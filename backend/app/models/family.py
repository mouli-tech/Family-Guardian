from __future__ import annotations

import uuid
import enum
from datetime import datetime
from typing import Optional

from sqlalchemy import String, DateTime, Integer, Float, Enum, ForeignKey, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base


class MemberRole(str, enum.Enum):
    SHOPPER = "shopper"
    APPROVER = "approver"


class ApprovalPolicy(str, enum.Enum):
    ANY_ONE_APPROVES = "any_one_approves"
    ALL_MUST_APPROVE = "all_must_approve"


class Family(Base):
    __tablename__ = "families"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    created_by: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    invite_code: Mapped[Optional[str]] = mapped_column(String(6), unique=True, nullable=True)
    invite_code_expires_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    members = relationship("FamilyMember", back_populates="family")
    settings = relationship("FamilySettings", back_populates="family", uselist=False)
    approval_requests = relationship("ApprovalRequest", back_populates="family")


class FamilyMember(Base):
    __tablename__ = "family_members"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    family_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("families.id"), nullable=False)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    role: Mapped[MemberRole] = mapped_column(Enum(MemberRole), nullable=False)
    joined_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    family = relationship("Family", back_populates="members")
    user = relationship("User", back_populates="family_memberships")


class FamilySettings(Base):
    __tablename__ = "family_settings"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    family_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("families.id"), unique=True, nullable=False
    )
    approval_policy: Mapped[ApprovalPolicy] = mapped_column(
        Enum(ApprovalPolicy), default=ApprovalPolicy.ANY_ONE_APPROVES
    )
    timeout_minutes: Mapped[int] = mapped_column(Integer, default=30)
    auto_approve_threshold: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    daily_spending_limit: Mapped[Optional[float]] = mapped_column(Float, nullable=True)

    # Relationships
    family = relationship("Family", back_populates="settings")
