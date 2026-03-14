from __future__ import annotations

import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel

from app.models.family import MemberRole, ApprovalPolicy


class FamilyCreate(BaseModel):
    name: str


class FamilyOut(BaseModel):
    id: uuid.UUID
    name: str
    created_by: uuid.UUID
    invite_code: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}


class JoinFamilyRequest(BaseModel):
    invite_code: str
    role: MemberRole = MemberRole.SHOPPER


class FamilyMemberOut(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    role: MemberRole
    joined_at: datetime
    user_name: Optional[str] = None
    user_phone: Optional[str] = None

    model_config = {"from_attributes": True}


class FamilySettingsUpdate(BaseModel):
    approval_policy: Optional[ApprovalPolicy] = None
    timeout_minutes: Optional[int] = None
    auto_approve_threshold: Optional[float] = None
    daily_spending_limit: Optional[float] = None


class FamilySettingsOut(BaseModel):
    approval_policy: ApprovalPolicy
    timeout_minutes: int
    auto_approve_threshold: Optional[float]
    daily_spending_limit: Optional[float]

    model_config = {"from_attributes": True}
