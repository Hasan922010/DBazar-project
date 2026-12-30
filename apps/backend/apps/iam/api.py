"""
IAM REST Endpoints registered on the Contract-First API Router.
"""
from __future__ import annotations

from django.http import HttpRequest

from apps.iam.models import User
from apps.iam.schemas import (
    AuthTokenResponse,
    KybVerifyRequest,
    LoginRequest,
    ManufacturerDashboardResponse,
    MobileBuyerProfileResponse,
    OrganizationResponse,
    RegisterOrganizationRequest,
    UpdateMobileBuyerProfileRequest,
    UserProfileResponse,
)
from apps.iam.services import (
    authenticate_user_credentials,
    get_manufacturer_dashboard_summary,
    get_mobile_buyer_profile_summary,
    register_organization_and_user,
    update_mobile_buyer_profile,
    verify_organization_kyb_with_eimzo,
)
from config.api_router import ApiError, api_router


@api_router.post(
    "iam/register",
    response=AuthTokenResponse,
    status_code=201,
    tags=["IAM"],
    summary="Tashkilot va foydalanuvchini ro'yxatdan o'tkazish",
    auth=False,
    operation_id="registerOrganizationAndUser",
)
def register_endpoint(request: HttpRequest, payload: RegisterOrganizationRequest) -> AuthTokenResponse:
    org, user, token = register_organization_and_user(
        username=payload.username,
        password=payload.password,
        phone=payload.phone,
        org_name=payload.org_name,
        legal_name=payload.legal_name,
        stir_inn=payload.stir_inn,
        role=payload.role,
        region=payload.region,
        address=payload.address,
    )
    user.organization = org
    return AuthTokenResponse(access_token=token, user=UserProfileResponse.model_validate(user))


@api_router.post(
    "iam/login",
    response=AuthTokenResponse,
    status_code=200,
    tags=["IAM"],
    summary="Tizimga kirish va JWT token olish",
    auth=False,
    operation_id="loginUser",
)
def login_endpoint(request: HttpRequest, payload: LoginRequest) -> AuthTokenResponse:
    user, token = authenticate_user_credentials(payload.username, payload.password)
    return AuthTokenResponse(access_token=token, user=UserProfileResponse.model_validate(user))


@api_router.post(
    "iam/kyb/verify",
    response=OrganizationResponse,
    status_code=200,
    tags=["IAM"],
    summary="E-Imzo PKCS#7 orqali tashkilot KYB maqomini tasdiqlash",
    auth=True,
    operation_id="verifyOrganizationKyb",
)
def verify_kyb_endpoint(request: HttpRequest, payload: KybVerifyRequest) -> OrganizationResponse:
    user: User = request.user  # type: ignore[assignment]
    if not user.organization_id:
        raise ApiError(400, "NO_ORGANIZATION", "Foydalanuvchi tashkilotga biriktirilmagan.")
    org = verify_organization_kyb_with_eimzo(
        organization_id=user.organization_id,
        pkcs7_signature=payload.pkcs7_signature,
    )
    return OrganizationResponse.model_validate(org)


@api_router.get(
    "iam/me",
    response=UserProfileResponse,
    status_code=200,
    tags=["IAM"],
    summary="Joriy foydalanuvchi va tashkilot profili",
    auth=True,
    operation_id="getCurrentUserProfile",
)
def me_endpoint(request: HttpRequest) -> UserProfileResponse:
    user: User = request.user  # type: ignore[assignment]
    return UserProfileResponse.model_validate(user)


@api_router.get(
    "iam/buyer-profile",
    response=MobileBuyerProfileResponse,
    status_code=200,
    tags=["IAM & Mobile Buyer Profile"],
    summary="Mobil Xaridor Profili: Hamyon, Nasiya limiti, 3-5% chegirma, Kassa ruxsatlari va 6 xonali yuk qabul kodlari (OTP)",
    auth=True,
    operation_id="getMobileBuyerProfile",
)
def get_buyer_profile_endpoint(request: HttpRequest) -> MobileBuyerProfileResponse:
    user: User = request.user  # type: ignore[assignment]
    data = get_mobile_buyer_profile_summary(user)
    return MobileBuyerProfileResponse(**data)


@api_router.patch(
    "iam/buyer-profile",
    response=MobileBuyerProfileResponse,
    status_code=200,
    tags=["IAM & Mobile Buyer Profile"],
    summary="Mobil Xaridor Profili sozlamalarini (ism-familiya, telefon, do'kon nomi, manzil, 2FA, qoldiq ulashish) yangilash",
    auth=True,
    operation_id="updateMobileBuyerProfile",
)
def update_buyer_profile_endpoint(
    request: HttpRequest,
    payload: UpdateMobileBuyerProfileRequest,
) -> MobileBuyerProfileResponse:
    user: User = request.user  # type: ignore[assignment]
    data = update_mobile_buyer_profile(
        user=user,
        full_name=payload.full_name,
        phone=payload.phone,
        store_name=payload.store_name,
        region=payload.region,
        delivery_address=payload.delivery_address,
        is_2fa_enabled=payload.is_2fa_enabled,
        telemetry_sharing_enabled=payload.telemetry_sharing_enabled,
    )
    return MobileBuyerProfileResponse(**data)


@api_router.get(
    "iam/manufacturer-dashboard",
    response=ManufacturerDashboardResponse,
    status_code=200,
    tags=["IAM & Manufacturer Cabinet"],
    summary="Ishlab chiqaruvchi kabineti: Zavod omborlari, SELLER_PAYOUT balansi, kelgan buyurtmalar, VMI va AI talab prognozi",
    auth=True,
    operation_id="getManufacturerDashboard",
)
def get_manufacturer_dashboard_endpoint(request: HttpRequest) -> ManufacturerDashboardResponse:
    user: User = request.user  # type: ignore[assignment]
    data = get_manufacturer_dashboard_summary(user)
    return ManufacturerDashboardResponse(**data)
