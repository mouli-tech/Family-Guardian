from __future__ import annotations

import random
import string
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.db.database import get_db
from app.models.user import User
from app.models.family import Family, FamilyMember, FamilySettings, MemberRole, ApprovalPolicy
from app.schemas.family import (
    FamilyCreate,
    FamilyOut,
    JoinFamilyRequest,
    FamilyMemberOut,
    FamilySettingsUpdate,
    FamilySettingsOut,
)
from app.services.auth import get_current_user

router = APIRouter()


def _generate_invite_code() -> str:
    return "".join(random.choices(string.digits, k=6))


@router.post("/create", response_model=FamilyOut)
async def create_family(
    body: FamilyCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    family = Family(name=body.name, created_by=user.id)
    db.add(family)
    await db.flush()

    # Creator joins as an approver by default
    member = FamilyMember(family_id=family.id, user_id=user.id, role=MemberRole.APPROVER)
    db.add(member)

    # Create default settings
    settings = FamilySettings(family_id=family.id)
    db.add(settings)

    await db.commit()
    await db.refresh(family)
    return family


@router.post("/invite")
async def generate_invite(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Find a family where the user is a member
    member_result = await db.execute(
        select(FamilyMember).where(FamilyMember.user_id == user.id)
    )
    membership = member_result.scalar_one_or_none()
    if not membership:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You are not in any family group")

    result = await db.execute(select(Family).where(Family.id == membership.family_id))
    family = result.scalar_one()

    family.invite_code = _generate_invite_code()
    family.invite_code_expires_at = datetime.now(timezone.utc) + timedelta(hours=24)
    await db.commit()

    return {
        "invite_code": family.invite_code,
        "expires_at": family.invite_code_expires_at.isoformat(),
    }


@router.post("/join", response_model=FamilyMemberOut)
async def join_family(
    body: JoinFamilyRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Find family by invite code
    result = await db.execute(
        select(Family).where(Family.invite_code == body.invite_code)
    )
    family = result.scalar_one_or_none()
    if not family:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Invalid invite code")

    if family.invite_code_expires_at and family.invite_code_expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invite code has expired")

    # Check if already a member
    existing = await db.execute(
        select(FamilyMember).where(
            FamilyMember.family_id == family.id,
            FamilyMember.user_id == user.id,
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Already a member of this family")

    member = FamilyMember(family_id=family.id, user_id=user.id, role=body.role)
    db.add(member)
    await db.commit()
    await db.refresh(member)

    return FamilyMemberOut(
        id=member.id,
        user_id=member.user_id,
        role=member.role,
        joined_at=member.joined_at,
        user_name=user.name,
        user_phone=user.phone,
    )


@router.get("/members", response_model=list[FamilyMemberOut])
async def list_members(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Find user's family
    member_result = await db.execute(
        select(FamilyMember).where(FamilyMember.user_id == user.id)
    )
    membership = member_result.scalar_one_or_none()
    if not membership:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You are not in any family group")

    result = await db.execute(
        select(FamilyMember)
        .options(selectinload(FamilyMember.user))
        .where(FamilyMember.family_id == membership.family_id)
    )
    members = result.scalars().all()

    return [
        FamilyMemberOut(
            id=m.id,
            user_id=m.user_id,
            role=m.role,
            joined_at=m.joined_at,
            user_name=m.user.name,
            user_phone=m.user.phone,
        )
        for m in members
    ]


@router.get("/settings", response_model=FamilySettingsOut)
async def get_settings(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    member_result = await db.execute(
        select(FamilyMember).where(FamilyMember.user_id == user.id)
    )
    membership = member_result.scalar_one_or_none()
    if not membership:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You are not in any family group")

    result = await db.execute(
        select(FamilySettings).where(FamilySettings.family_id == membership.family_id)
    )
    settings = result.scalar_one_or_none()
    if not settings:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Settings not found")

    return settings


@router.patch("/settings", response_model=FamilySettingsOut)
async def update_settings(
    body: FamilySettingsUpdate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    member_result = await db.execute(
        select(FamilyMember).where(FamilyMember.user_id == user.id)
    )
    membership = member_result.scalar_one_or_none()
    if not membership:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You are not in any family group")

    result = await db.execute(
        select(FamilySettings).where(FamilySettings.family_id == membership.family_id)
    )
    settings = result.scalar_one_or_none()
    if not settings:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Settings not found")

    update_data = body.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(settings, field, value)

    await db.commit()
    await db.refresh(settings)
    return settings
