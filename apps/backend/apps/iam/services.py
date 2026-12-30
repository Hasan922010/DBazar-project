"""
IAM Service Layer: JWT Token issuance/verification, KYB E-Imzo verification, RBAC guards.
"""
from __future__ import annotations

import base64
import hashlib
import hmac
import json
import sys
import time
import uuid
from pathlib import Path
from typing import Iterable, Optional

from django.conf import settings
from django.contrib.auth import authenticate
from django.db import transaction
from django.db.models import Sum
from django.http import HttpRequest

from apps.iam.models import KybStatus, Organization, OrganizationRole, User
from config.api_router import ApiError

# Import UzGovSandboxEmulator from packages/mocks-and-emulators/uz-gov-sandbox
SANDBOX_DIR = Path(settings.BASE_DIR).parent.parent / "packages" / "mocks-and-emulators" / "uz-gov-sandbox"
if str(SANDBOX_DIR) not in sys.path:
    sys.path.insert(0, str(SANDBOX_DIR))
from sandbox import UzGovSandboxEmulator  # type: ignore[import-not-found]  # noqa: E402


def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64url_decode(data: str) -> bytes:
    padding = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + padding)


def issue_jwt_token(user: User, ttl_seconds: int = 86400) -> str:
    header = {"alg": "HS256", "typ": "JWT"}
    now = int(time.time())
    payload = {
        "sub": str(user.id),
        "username": user.username,
        "org_id": str(user.organization_id) if user.organization_id else None,
        "role": user.role,
        "iat": now,
        "exp": now + ttl_seconds,
    }
    header_b64 = _b64url_encode(json.dumps(header, separators=(",", ":")).encode("utf-8"))
    payload_b64 = _b64url_encode(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    signing_input = f"{header_b64}.{payload_b64}".encode("ascii")
    signature = hmac.new(settings.SECRET_KEY.encode("utf-8"), signing_input, hashlib.sha256).digest()
    return f"{header_b64}.{payload_b64}.{_b64url_encode(signature)}"


def verify_jwt_token(token: str) -> Optional[dict]:
    try:
        parts = token.split(".")
        if len(parts) != 3:
            return None
        header_b64, payload_b64, sig_b64 = parts
        signing_input = f"{header_b64}.{payload_b64}".encode("ascii")
        expected_sig = hmac.new(settings.SECRET_KEY.encode("utf-8"), signing_input, hashlib.sha256).digest()
        actual_sig = _b64url_decode(sig_b64)
        if not hmac.compare_digest(expected_sig, actual_sig):
            return None
        payload = json.loads(_b64url_decode(payload_b64).decode("utf-8"))
        if payload.get("exp", 0) < int(time.time()):
            return None
        return payload
    except Exception:
        return None


def resolve_request_user(request: HttpRequest) -> Optional[User]:
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return None
    token = auth_header[len("Bearer ") :].strip()
    claims = verify_jwt_token(token)
    if not claims or not claims.get("sub"):
        return None
    return User.objects.select_related("organization").filter(id=claims["sub"], is_active=True).first()


def require_roles(user: User, allowed_roles: Iterable[str]) -> Organization:
    allowed_set = set(allowed_roles)
    if user.role not in allowed_set and user.role != OrganizationRole.ADMIN:
        raise ApiError(
            403,
            "FORBIDDEN_ROLE",
            f"Ushbu amal uchun ruxsat etilgan rollar: {', '.join(sorted(allowed_set))}. Sizning rolingiz: {user.role}",
        )
    if user.organization is None:
        raise ApiError(403, "NO_ORGANIZATION", "Foydalanuvchi hech qanday tashkilotga biriktirilmagan.")
    return user.organization


@transaction.atomic
def register_organization_and_user(
    *,
    username: str,
    password: str,
    phone: str,
    org_name: str,
    legal_name: str,
    stir_inn: str,
    role: str,
    region: str = "Toshkent",
    address: str = "",
) -> tuple[Organization, User, str]:
    if Organization.objects.filter(stir_inn=stir_inn).exists():
        raise ApiError(409, "STIR_ALREADY_EXISTS", f"STIR {stir_inn} bilan tashkilot allaqachon ro'yxatdan o'tgan.")
    if User.objects.filter(username=username).exists() or User.objects.filter(phone=phone).exists():
        raise ApiError(409, "USER_ALREADY_EXISTS", "Foydalanuvchi nomi yoki telefon raqami band.")

    organization = Organization.objects.create(
        name=org_name,
        legal_name=legal_name,
        stir_inn=stir_inn,
        role=role,
        kyb_status=KybStatus.PENDING,
        region=region,
        address=address,
    )
    organization.full_clean()

    user = User(
        username=username,
        phone=phone,
        organization=organization,
        role=role,
    )
    user.set_password(password)
    user.save()

    token = issue_jwt_token(user)
    return organization, user, token


def authenticate_user_credentials(username: str, password: str) -> tuple[User, str]:
    user = authenticate(username=username, password=password)
    if user is None:
        raise ApiError(401, "INVALID_CREDENTIALS", "Login yoki parol noto'g'ri.")
    token = issue_jwt_token(user)
    return user, token


@transaction.atomic
def verify_organization_kyb_with_eimzo(
    *,
    organization_id: uuid.UUID,
    pkcs7_signature: str,
) -> Organization:
    org = Organization.objects.select_for_update().filter(id=organization_id).first()
    if org is None:
        raise ApiError(404, "ORG_NOT_FOUND", "Tashkilot topilmadi.")

    result = UzGovSandboxEmulator.verify_eimzo_pkcs7(pkcs7_signature, org.stir_inn)
    if not result["valid"]:
        org.kyb_status = KybStatus.REJECTED
        org.save(update_fields=["kyb_status", "updated_at"])
        raise ApiError(400, "EIMZO_VERIFICATION_FAILED", result["error"])

    org.kyb_status = KybStatus.VERIFIED
    org.eimzo_cert_serial = result["certificate_serial"]
    org.save(update_fields=["kyb_status", "eimzo_cert_serial", "updated_at"])
    return org


def get_mobile_buyer_profile_summary(user: User) -> dict:
    """
    Aggregates the complete Mobile Buyer (Xaridor) profile:
    - Organization KYB, delivery address, 2FA status
    - Wallet balance, Nasiya (Data-for-Credit) limit & discount tier, active Escrow safe payments (in tiyin)
    - Active in-transit SubOrders with the buyer's secret 6-digit `pod_otp_code` and `waybill_qr_token`
    """
    org = require_roles(user, [OrganizationRole.CUSTOMER, OrganizationRole.INTERMEDIARY])
    from apps.billing.models import AccountType, EscrowHold, EscrowStatus
    from apps.billing.services import get_or_create_ledger_account
    from apps.inventory.models import PosTelemetryPermission
    from apps.orders.models import Order, SubOrder
    from apps.pos_sync.models import PosStore

    wallet = get_or_create_ledger_account(org, AccountType.BUYER_WALLET)
    active_safe_payment_tiyin = (
        EscrowHold.objects.filter(buyer_org=org, status=EscrowStatus.HELD)
        .aggregate(total=Sum("amount_tiyin"))
        .get("total")
        or 0
    )
    total_orders_count = Order.objects.filter(buyer_org=org).count()
    pos_store_qs = list(PosStore.objects.filter(organization=org).order_by("created_at"))
    pos_stores_count = sum(1 for s in pos_store_qs if s.is_active)
    pos_stores = [
        {
            "id": s.id,
            "name": s.name,
            "terminal_id": s.terminal_id,
            "address": s.address,
            "is_active": s.is_active,
            "last_hlc_timestamp": s.last_hlc_timestamp,
        }
        for s in pos_store_qs
    ]
    active_pos_store_id = pos_store_qs[0].id if pos_store_qs else None

    telemetry_qs = list(
        PosTelemetryPermission.objects.select_related("viewer_org")
        .filter(customer_org=org)
        .order_by("granted_at")
    )
    telemetry_permissions_count = sum(1 for p in telemetry_qs if p.is_active)
    telemetry_permissions = [
        {
            "viewer_org_id": p.viewer_org_id,
            "viewer_org_name": p.viewer_org.name,
            "is_active": p.is_active,
        }
        for p in telemetry_qs
    ]

    sub_orders = list(
        SubOrder.objects.select_related("seller_org", "shipment")
        .filter(order__buyer_org=org)
        .order_by("-created_at")[:10]
    )
    active_deliveries = []
    for sub in sub_orders:
        shipment = getattr(sub, "shipment", None)
        active_deliveries.append(
            {
                "sub_order_id": sub.id,
                "shipment_id": shipment.id if shipment else None,
                "seller_name": sub.seller_org.name,
                "status": shipment.status if shipment else sub.status,
                "subtotal_amount_tiyin": sub.subtotal_amount_tiyin,
                "waybill_qr_token": sub.waybill_qr_token,
                "pod_otp_code": shipment.pod_otp_code if shipment else "",
                "is_pos_inbounded": sub.is_pos_inbounded,
            }
        )

    full_name = f"{user.first_name} {user.last_name}".strip() or user.username

    return {
        "user_id": user.id,
        "username": user.username,
        "full_name": full_name,
        "phone": user.phone,
        "is_2fa_enabled": user.is_2fa_enabled,
        "organization_id": org.id,
        "store_name": org.name,
        "legal_name": org.legal_name,
        "stir_inn": org.stir_inn,
        "kyb_status": org.kyb_status,
        "region": org.region,
        "delivery_address": org.address,
        "wallet_balance_tiyin": wallet.balance_tiyin,
        "credit_limit_tiyin": wallet.credit_limit_tiyin,
        "discount_tier_bps": wallet.discount_tier_bps,
        "active_safe_payment_tiyin": active_safe_payment_tiyin,
        "total_orders_count": total_orders_count,
        "pos_stores_count": pos_stores_count,
        "telemetry_permissions_count": telemetry_permissions_count,
        "telemetry_sharing_enabled": telemetry_permissions_count > 0,
        "active_pos_store_id": active_pos_store_id,
        "pos_stores": pos_stores,
        "telemetry_permissions": telemetry_permissions,
        "active_deliveries": active_deliveries,
        "app_version": "DBazar v1.0.0",
    }


@transaction.atomic
def update_mobile_buyer_profile(
    *,
    user: User,
    full_name: Optional[str] = None,
    phone: Optional[str] = None,
    store_name: Optional[str] = None,
    region: Optional[str] = None,
    delivery_address: Optional[str] = None,
    is_2fa_enabled: Optional[bool] = None,
    telemetry_sharing_enabled: Optional[bool] = None,
) -> dict:
    org = require_roles(user, [OrganizationRole.CUSTOMER, OrganizationRole.INTERMEDIARY])
    org_fields = []
    if store_name is not None:
        org.name = store_name.strip()
        org_fields.append("name")
    if region is not None:
        org.region = region.strip()
        org_fields.append("region")
    if delivery_address is not None:
        org.address = delivery_address.strip()
        org_fields.append("address")
    if org_fields:
        org_fields.append("updated_at")
        org.save(update_fields=org_fields)

    user_fields = []
    if full_name is not None:
        parts = full_name.strip().split(None, 1)
        user.first_name = parts[0] if parts else ""
        user.last_name = parts[1] if len(parts) > 1 else ""
        user_fields.extend(["first_name", "last_name"])
    if phone is not None:
        clean_phone = phone.strip()
        if User.objects.filter(phone=clean_phone).exclude(id=user.id).exists():
            raise ApiError(409, "PHONE_ALREADY_EXISTS", "Ushbu telefon raqami boshqa foydalanuvchiga biriktirilgan.")
        user.phone = clean_phone
        user_fields.append("phone")
    if is_2fa_enabled is not None and user.is_2fa_enabled != is_2fa_enabled:
        user.is_2fa_enabled = is_2fa_enabled
        user_fields.append("is_2fa_enabled")
    if user_fields:
        user_fields.append("updated_at")
        user.save(update_fields=user_fields)

    if telemetry_sharing_enabled is not None:
        from apps.billing.models import AccountType
        from apps.billing.services import get_or_create_ledger_account
        from apps.inventory.models import PosTelemetryPermission

        PosTelemetryPermission.objects.filter(customer_org=org).update(is_active=telemetry_sharing_enabled)
        wallet = get_or_create_ledger_account(org, AccountType.BUYER_WALLET)
        if telemetry_sharing_enabled:
            wallet.discount_tier_bps = 500
            wallet.credit_limit_tiyin = max(wallet.credit_limit_tiyin, 500_000_000)
        else:
            wallet.discount_tier_bps = 0
            wallet.credit_limit_tiyin = 0
        wallet.save(update_fields=["discount_tier_bps", "credit_limit_tiyin", "updated_at"])

    return get_mobile_buyer_profile_summary(user)


def get_manufacturer_dashboard_summary(user: User) -> dict:
    """
    Aggregates the complete Manufacturer (Ishlab chiqaruvchi) cabinet dashboard:
    - Factory KYB & STIR, Seller Payout balance & pending Escrow holds (in tiyin)
    - Factory Warehouses & FEFO stock totals, active Products & Offers counts
    - Incoming B2B SubOrders, permitted VMI dealers telemetry, and 30-day AI demand forecast
    """
    org = require_roles(user, [OrganizationRole.MANUFACTURER, OrganizationRole.INTERMEDIARY])
    from apps.billing.models import AccountType, EscrowHold, EscrowStatus
    from apps.billing.services import get_or_create_ledger_account
    from apps.catalog.models import Offer, Product
    from apps.inventory.models import InventoryStock, PosTelemetryPermission, Warehouse
    from apps.inventory.services import (
        calculate_ai_regional_demand_forecast,
        get_isolated_vmi_telemetry,
    )
    from apps.orders.models import OrderStatus, SubOrder

    payout_wallet = get_or_create_ledger_account(org, AccountType.SELLER_PAYABLE)
    active_escrow_pending_tiyin = (
        EscrowHold.objects.filter(seller_org=org, status=EscrowStatus.HELD)
        .aggregate(total=Sum("amount_tiyin"))
        .get("total")
        or 0
    )

    active_products_count = Product.objects.filter(manufacturer=org, is_active=True).count()
    active_offers_count = Offer.objects.filter(seller=org, is_active=True).count()

    warehouses = []
    total_factory_stock_qty = 0
    for wh in Warehouse.objects.filter(organization=org, is_active=True).order_by("created_at"):
        agg = InventoryStock.objects.filter(warehouse=wh).aggregate(
            avail=Sum("available_qty"),
            res=Sum("reserved_qty"),
        )
        avail = int(agg.get("avail") or 0)
        res = int(agg.get("res") or 0)
        total_factory_stock_qty += avail
        warehouses.append(
            {
                "id": wh.id,
                "name": wh.name,
                "code": wh.code,
                "region": wh.region,
                "total_available_qty": avail,
                "total_reserved_qty": res,
            }
        )

    sub_qs = list(
        SubOrder.objects.select_related("order__buyer_org")
        .prefetch_related("items")
        .filter(seller_org=org)
        .order_by("-created_at")[:20]
    )
    pending_sub_orders_count = sum(
        1 for s in sub_qs if s.status == OrderStatus.PENDING
    )
    incoming_sub_orders = [
        {
            "sub_order_id": s.id,
            "buyer_org_name": s.order.buyer_org.name,
            "status": s.status,
            "subtotal_amount_tiyin": s.subtotal_amount_tiyin,
            "waybill_qr_token": s.waybill_qr_token,
            "items_count": s.items.count(),
        }
        for s in sub_qs
    ]

    connected_dealers_count = (
        PosTelemetryPermission.objects.filter(viewer_org=org, is_active=True)
        .values("customer_org_id")
        .distinct()
        .count()
    )
    lineages = get_isolated_vmi_telemetry(viewer_org=org)
    total_store_stock_qty = sum(ln.current_pos_qty for ln in lineages)
    total_store_sold_qty = sum(ln.sold_pos_qty for ln in lineages)
    low_stock_alert_count = sum(1 for ln in lineages if ln.current_pos_qty <= ln.min_restock_threshold)
    forecast_items = calculate_ai_regional_demand_forecast(org)
    forecast_next_30d_total_qty = sum(int(item["forecast_next_30d_qty"]) for item in forecast_items)

    return {
        "organization_id": org.id,
        "factory_name": org.name,
        "legal_name": org.legal_name,
        "stir_inn": org.stir_inn,
        "kyb_status": org.kyb_status,
        "region": org.region,
        "seller_payout_balance_tiyin": payout_wallet.balance_tiyin,
        "active_escrow_pending_tiyin": active_escrow_pending_tiyin,
        "active_products_count": active_products_count,
        "active_offers_count": active_offers_count,
        "total_factory_stock_qty": total_factory_stock_qty,
        "pending_sub_orders_count": pending_sub_orders_count,
        "connected_dealers_count": connected_dealers_count,
        "total_store_stock_qty": total_store_stock_qty,
        "total_store_sold_qty": total_store_sold_qty,
        "low_stock_alert_count": low_stock_alert_count,
        "forecast_next_30d_total_qty": forecast_next_30d_total_qty,
        "warehouses": warehouses,
        "incoming_sub_orders": incoming_sub_orders,
    }
