from __future__ import annotations

import json
import uuid
import logging
from datetime import datetime, timedelta, timezone
from typing import Optional

from sqlalchemy import select, func as sa_func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from fastapi import HTTPException, status

from app.models.approval import ApprovalRequest, ApprovalResponse, RequestStatus, Decision, Platform
from app.models.family import Family, FamilyMember, FamilySettings, MemberRole, ApprovalPolicy
from app.models.user import User
from app.services.notification import notify_approvers, notify_shopper_result
from app.websocket.hub import manager
from app.db.redis import redis_client

logger = logging.getLogger(__name__)

PENDING_CACHE_PREFIX = "pending:"


async def create_approval_request(
    db: AsyncSession,
    shopper: User,
    product_name: str,
    product_price: float,
    product_url: str,
    platform: Platform,
    product_image_url: Optional[str] = None,
) -> ApprovalRequest:
    """Create a new approval request and fan out notifications to approvers."""

    # Find the shopper's family
    member_result = await db.execute(
        select(FamilyMember).where(
            FamilyMember.user_id == shopper.id,
            FamilyMember.role == MemberRole.SHOPPER,
        )
    )
    membership = member_result.scalar_one_or_none()
    if not membership:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You are not a shopper in any family group",
        )

    family_id = membership.family_id

    # Check for duplicate pending requests (same product URL from same shopper)
    duplicate_result = await db.execute(
        select(ApprovalRequest).where(
            ApprovalRequest.shopper_id == shopper.id,
            ApprovalRequest.product_url == product_url,
            ApprovalRequest.status == RequestStatus.PENDING,
        )
    )
    if duplicate_result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A pending approval already exists for this product",
        )

    # Load family settings
    settings_result = await db.execute(
        select(FamilySettings).where(FamilySettings.family_id == family_id)
    )
    family_settings = settings_result.scalar_one_or_none()
    timeout_minutes = family_settings.timeout_minutes if family_settings else 30

    # Check auto-approve threshold
    if family_settings and family_settings.auto_approve_threshold is not None:
        if product_price <= family_settings.auto_approve_threshold:
            logger.info(f"Auto-approving ₹{product_price} (threshold: ₹{family_settings.auto_approve_threshold})")
            request = ApprovalRequest(
                family_id=family_id,
                shopper_id=shopper.id,
                product_name=product_name,
                product_price=product_price,
                product_image_url=product_image_url,
                product_url=product_url,
                platform=platform,
                status=RequestStatus.APPROVED,
                resolved_at=datetime.now(timezone.utc),
                timeout_at=datetime.now(timezone.utc),
            )
            db.add(request)
            await db.commit()
            await db.refresh(request)
            return request

    # Check daily spending limit
    if family_settings and family_settings.daily_spending_limit is not None:
        today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
        spent_result = await db.execute(
            select(sa_func.coalesce(sa_func.sum(ApprovalRequest.product_price), 0)).where(
                ApprovalRequest.family_id == family_id,
                ApprovalRequest.shopper_id == shopper.id,
                ApprovalRequest.status == RequestStatus.APPROVED,
                ApprovalRequest.created_at >= today_start,
            )
        )
        today_spent = spent_result.scalar()
        if today_spent + product_price > family_settings.daily_spending_limit:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Daily spending limit exceeded. Spent today: ₹{today_spent:.0f}, "
                       f"limit: ₹{family_settings.daily_spending_limit:.0f}",
            )

    # Create the request
    request = ApprovalRequest(
        family_id=family_id,
        shopper_id=shopper.id,
        product_name=product_name,
        product_price=product_price,
        product_image_url=product_image_url,
        product_url=product_url,
        platform=platform,
        status=RequestStatus.PENDING,
        timeout_at=datetime.now(timezone.utc) + timedelta(minutes=timeout_minutes),
    )
    db.add(request)
    await db.commit()
    await db.refresh(request)

    # Cache pending request in Redis (TTL = family timeout)
    try:
        cache_data = json.dumps({
            "id": str(request.id),
            "family_id": str(family_id),
            "shopper_id": str(shopper.id),
            "product_name": product_name,
            "product_price": product_price,
            "product_url": product_url,
            "platform": platform.value,
        })
        await redis_client.setex(
            f"{PENDING_CACHE_PREFIX}{request.id}",
            timeout_minutes * 60,
            cache_data,
        )
    except Exception:
        logger.warning("Failed to cache pending request in Redis")

    # Find approvers in the family
    approvers_result = await db.execute(
        select(FamilyMember.user_id).where(
            FamilyMember.family_id == family_id,
            FamilyMember.role == MemberRole.APPROVER,
        )
    )
    approver_ids = [row[0] for row in approvers_result.all()]

    # Fan out notifications
    if approver_ids:
        await notify_approvers(db, request, approver_ids)
        # Also push via WebSocket
        for approver_id in approver_ids:
            await manager.send_to_user(approver_id, {
                "type": "new_request",
                "request_id": str(request.id),
                "product_name": request.product_name,
                "product_price": request.product_price,
                "product_image_url": request.product_image_url,
                "platform": request.platform.value,
                "shopper_id": str(request.shopper_id),
            })

    return request


async def process_response(
    db: AsyncSession,
    approver: User,
    request_id: uuid.UUID,
    decision: Decision,
    comment: Optional[str] = None,
) -> ApprovalRequest:
    """Process an approver's response and evaluate whether the request state should transition."""

    # Load the request
    result = await db.execute(
        select(ApprovalRequest)
        .options(selectinload(ApprovalRequest.responses))
        .where(ApprovalRequest.id == request_id)
    )
    request = result.scalar_one_or_none()
    if not request:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Approval request not found")

    if request.status != RequestStatus.PENDING:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Request is already {request.status.value}",
        )

    # Verify approver is in the same family
    member_result = await db.execute(
        select(FamilyMember).where(
            FamilyMember.family_id == request.family_id,
            FamilyMember.user_id == approver.id,
            FamilyMember.role == MemberRole.APPROVER,
        )
    )
    if not member_result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not an approver in this family",
        )

    # Check for duplicate response
    existing = [r for r in request.responses if r.approver_id == approver.id]
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have already responded to this request",
        )

    # Save the response
    response = ApprovalResponse(
        request_id=request_id,
        approver_id=approver.id,
        decision=decision,
        comment=comment,
    )
    db.add(response)

    # Evaluate state transition
    new_status = await _evaluate_decision(db, request, decision)
    if new_status:
        request.status = new_status
        request.resolved_at = datetime.now(timezone.utc)
        await db.commit()
        await db.refresh(request)

        # Invalidate Redis cache for resolved request
        try:
            await redis_client.delete(f"{PENDING_CACHE_PREFIX}{request.id}")
        except Exception:
            logger.warning("Failed to invalidate pending cache in Redis")

        # Notify shopper of the result
        await notify_shopper_result(db, request)
        await manager.send_to_user(request.shopper_id, {
            "type": "request_resolved",
            "request_id": str(request.id),
            "status": request.status.value,
        })
    else:
        await db.commit()
        await db.refresh(request)

    # Notify shopper of the individual response (even if not yet resolved)
    await manager.send_to_user(request.shopper_id, {
        "type": "response_received",
        "request_id": str(request.id),
        "approver_id": str(approver.id),
        "decision": decision.value,
        "comment": comment,
        "current_status": request.status.value,
    })

    return request


async def _evaluate_decision(
    db: AsyncSession,
    request: ApprovalRequest,
    new_decision: Decision,
) -> Optional[RequestStatus]:
    """Determine if the request status should change based on the new response + policy."""

    # Any rejection immediately rejects the request
    if new_decision == Decision.REJECT:
        return RequestStatus.REJECTED

    # Load the approval policy
    settings_result = await db.execute(
        select(FamilySettings).where(FamilySettings.family_id == request.family_id)
    )
    family_settings = settings_result.scalar_one_or_none()
    policy = family_settings.approval_policy if family_settings else ApprovalPolicy.ANY_ONE_APPROVES

    if policy == ApprovalPolicy.ANY_ONE_APPROVES:
        return RequestStatus.APPROVED

    # ALL_MUST_APPROVE: check if all approvers have approved
    approvers_result = await db.execute(
        select(sa_func.count(FamilyMember.id)).where(
            FamilyMember.family_id == request.family_id,
            FamilyMember.role == MemberRole.APPROVER,
        )
    )
    total_approvers = approvers_result.scalar()

    # Count existing approvals + this new one
    approval_count = sum(1 for r in request.responses if r.decision == Decision.APPROVE) + 1

    if approval_count >= total_approvers:
        return RequestStatus.APPROVED

    return None  # Not yet resolved


async def handle_timeout(db: AsyncSession, request_id: uuid.UUID) -> None:
    """Transition a request to TIMED_OUT if it's still PENDING."""
    result = await db.execute(
        select(ApprovalRequest).where(ApprovalRequest.id == request_id)
    )
    request = result.scalar_one_or_none()
    if not request or request.status != RequestStatus.PENDING:
        return

    request.status = RequestStatus.TIMED_OUT
    request.resolved_at = datetime.now(timezone.utc)
    await db.commit()

    # Invalidate Redis cache
    try:
        await redis_client.delete(f"{PENDING_CACHE_PREFIX}{request_id}")
    except Exception:
        pass

    logger.info(f"Request {request_id} timed out")
    await notify_shopper_result(db, request)
    await manager.send_to_user(request.shopper_id, {
        "type": "request_resolved",
        "request_id": str(request.id),
        "status": "timed_out",
    })
