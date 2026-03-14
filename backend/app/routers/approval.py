from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_db
from app.models.user import User
from app.models.approval import ApprovalRequest, RequestStatus
from app.models.family import FamilyMember, MemberRole
from app.schemas.approval import ApprovalRequestCreate, ApprovalResponseCreate, ApprovalRequestOut
from app.services.auth import get_current_user
from app.services.approval_engine import create_approval_request, process_response

router = APIRouter()


@router.post("/request", response_model=ApprovalRequestOut)
async def submit_approval_request(
    body: ApprovalRequestCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    request = await create_approval_request(
        db=db,
        shopper=user,
        product_name=body.product_name,
        product_price=body.product_price,
        product_url=body.product_url,
        platform=body.platform,
        product_image_url=body.product_image_url,
    )
    return request


@router.post("/respond", response_model=ApprovalRequestOut)
async def submit_response(
    body: ApprovalResponseCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    request = await process_response(
        db=db,
        approver=user,
        request_id=body.request_id,
        decision=body.decision,
        comment=body.comment,
    )
    return request


@router.get("/pending", response_model=list[ApprovalRequestOut])
async def get_pending_requests(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get all pending approval requests for the approver's family."""
    # Find the approver's family
    member_result = await db.execute(
        select(FamilyMember.family_id).where(
            FamilyMember.user_id == user.id,
            FamilyMember.role == MemberRole.APPROVER,
        )
    )
    family_ids = [row[0] for row in member_result.all()]

    if not family_ids:
        return []

    result = await db.execute(
        select(ApprovalRequest)
        .where(
            ApprovalRequest.family_id.in_(family_ids),
            ApprovalRequest.status == RequestStatus.PENDING,
        )
        .order_by(desc(ApprovalRequest.created_at))
    )
    return result.scalars().all()


@router.get("/history", response_model=list[ApprovalRequestOut])
async def get_history(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    limit: int = Query(default=50, le=100),
    offset: int = Query(default=0, ge=0),
):
    """Get approval history for the user's family (visible to both shoppers and approvers)."""
    member_result = await db.execute(
        select(FamilyMember.family_id).where(FamilyMember.user_id == user.id)
    )
    family_ids = [row[0] for row in member_result.all()]

    if not family_ids:
        return []

    result = await db.execute(
        select(ApprovalRequest)
        .where(ApprovalRequest.family_id.in_(family_ids))
        .order_by(desc(ApprovalRequest.created_at))
        .offset(offset)
        .limit(limit)
    )
    return result.scalars().all()
