"""
Pydantic v2 Contracts for IAM module.
"""
from __future__ import annotations

import uuid
from typing import List, Literal, Optional
from pydantic import BaseModel, ConfigDict, Field


class RegisterOrganizationRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=64)
    password: str = Field(..., min_length=6, max_length=128)
    phone: str = Field(..., min_length=9, max_length=20)
    org_name: str = Field(..., min_length=2, max_length=255)
    legal_name: str = Field(..., min_length=2, max_length=255)
    stir_inn: str = Field(..., pattern=r"^\d{9}$", description="9 xonali STIR (INN)")
    role: Literal["MANUFACTURER", "INTERMEDIARY", "LOGISTICS", "CUSTOMER", "ADMIN"]
    region: str = "Toshkent"
    address: str = ""


class LoginRequest(BaseModel):
    username: str
    password: str


class KybVerifyRequest(BaseModel):
    pkcs7_signature: str = Field(..., min_length=12, description="E-Imzo PKCS#7 raqamli imzosi")


class OrganizationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    legal_name: str
    stir_inn: str
    role: str
    kyb_status: str
    eimzo_cert_serial: str
    region: str


class UserProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    username: str
    phone: str
    role: str
    is_2fa_enabled: bool
    organization: Optional[OrganizationResponse] = None


class AuthTokenResponse(BaseModel):
    access_token: str
    token_type: str = "Bearer"
    user: UserProfileResponse


class BuyerActiveDeliveryItemSchema(BaseModel):
    sub_order_id: uuid.UUID
    shipment_id: Optional[uuid.UUID] = None
    seller_name: str
    status: str
    subtotal_amount_tiyin: int
    waybill_qr_token: str
    pod_otp_code: str
    is_pos_inbounded: bool


class BuyerPosStoreItemSchema(BaseModel):
    id: uuid.UUID
    name: str
    terminal_id: str
    address: str
    is_active: bool
    last_hlc_timestamp: str


class BuyerTelemetryPermissionItemSchema(BaseModel):
    viewer_org_id: uuid.UUID
    viewer_org_name: str
    is_active: bool


class MobileBuyerProfileResponse(BaseModel):
    user_id: uuid.UUID
    username: str
    full_name: str
    phone: str
    is_2fa_enabled: bool
    organization_id: uuid.UUID
    store_name: str
    legal_name: str
    stir_inn: str
    kyb_status: str
    region: str
    delivery_address: str
    wallet_balance_tiyin: int
    credit_limit_tiyin: int
    discount_tier_bps: int
    active_safe_payment_tiyin: int
    total_orders_count: int
    pos_stores_count: int
    telemetry_permissions_count: int
    telemetry_sharing_enabled: bool
    active_pos_store_id: Optional[uuid.UUID] = None
    pos_stores: List[BuyerPosStoreItemSchema] = []
    telemetry_permissions: List[BuyerTelemetryPermissionItemSchema] = []
    active_deliveries: List[BuyerActiveDeliveryItemSchema]
    app_version: str = "DBazar v1.0.0"


class UpdateMobileBuyerProfileRequest(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=150)
    phone: Optional[str] = Field(default=None, min_length=9, max_length=20)
    store_name: Optional[str] = Field(default=None, min_length=2, max_length=255)
    region: Optional[str] = Field(default=None, min_length=2, max_length=100)
    delivery_address: Optional[str] = None
    is_2fa_enabled: Optional[bool] = None
    telemetry_sharing_enabled: Optional[bool] = None


class ManufacturerWarehouseSummarySchema(BaseModel):
    id: uuid.UUID
    name: str
    code: str
    region: str
    total_available_qty: int
    total_reserved_qty: int


class ManufacturerIncomingSubOrderSchema(BaseModel):
    sub_order_id: uuid.UUID
    buyer_org_name: str
    status: str
    subtotal_amount_tiyin: int
    waybill_qr_token: str
    items_count: int


class ManufacturerDashboardResponse(BaseModel):
    organization_id: uuid.UUID
    factory_name: str
    legal_name: str
    stir_inn: str
    kyb_status: str
    region: str
    seller_payout_balance_tiyin: int
    active_escrow_pending_tiyin: int
    active_products_count: int
    active_offers_count: int
    total_factory_stock_qty: int
    pending_sub_orders_count: int
    connected_dealers_count: int
    total_store_stock_qty: int
    total_store_sold_qty: int
    low_stock_alert_count: int
    forecast_next_30d_total_qty: int
    warehouses: List[ManufacturerWarehouseSummarySchema]
    incoming_sub_orders: List[ManufacturerIncomingSubOrderSchema]
