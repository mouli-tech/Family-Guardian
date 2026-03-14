from __future__ import annotations

import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel

from app.models.approval import Platform, RequestStatus, Decision


class ApprovalRequestCreate(BaseModel):
    product_name: str
    product_price: float
    product_image_url: Optional[str] = None
    product_url: str
    platform: Platform


class ApprovalResponseCreate(BaseModel):
    request_id: uuid.UUID
    decision: Decision
    comment: Optional[str] = None


class ApprovalRequestOut(BaseModel):
    id: uuid.UUID
    family_id: uuid.UUID
    shopper_id: uuid.UUID
    product_name: str
    product_price: float
    product_image_url: Optional[str]
    product_url: str
    platform: Platform
    status: RequestStatus
    created_at: datetime
    resolved_at: Optional[datetime]
    timeout_at: datetime

    model_config = {"from_attributes": True}


class ApprovalResponseOut(BaseModel):
    id: uuid.UUID
    request_id: uuid.UUID
    approver_id: uuid.UUID
    decision: Decision
    comment: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}
