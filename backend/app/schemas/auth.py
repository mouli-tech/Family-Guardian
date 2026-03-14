from __future__ import annotations

import uuid
from pydantic import BaseModel


class RegisterRequest(BaseModel):
    phone: str
    name: str
    otp: str


class LoginRequest(BaseModel):
    phone: str
    otp: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class RefreshRequest(BaseModel):
    refresh_token: str


class DeviceRegisterRequest(BaseModel):
    fcm_token: str
    platform: str  # "android" or "ios"


class UserResponse(BaseModel):
    id: uuid.UUID
    phone: str
    name: str

    model_config = {"from_attributes": True}
