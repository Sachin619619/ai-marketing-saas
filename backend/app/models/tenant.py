import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Text, Index
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship, Mapped, mapped_column
from typing import Optional, List

from app.database import Base


class Tenant(Base):
    __tablename__ = "tenants"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    slug: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    domain: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    logo_url: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    plan: Mapped[str] = mapped_column(String(50), default="free_trial")
    status: Mapped[str] = mapped_column(String(20), default="active")
    settings: Mapped[dict] = mapped_column(JSONB, default=dict)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow
    )

    # Relationships
    users = relationship("User", back_populates="tenant", lazy="selectin")
    subscription = relationship("Subscription", back_populates="tenant", uselist=False, lazy="selectin")
    onboarding_response = relationship("OnboardingResponse", back_populates="tenant", uselist=False, lazy="selectin")
    strategies = relationship("Strategy", back_populates="tenant", lazy="selectin")
    contents = relationship("Content", back_populates="tenant", lazy="selectin")
    campaigns = relationship("Campaign", back_populates="tenant", lazy="selectin")
    leads = relationship("Lead", back_populates="tenant", lazy="selectin")
    audit_logs = relationship("AuditLog", back_populates="tenant", lazy="selectin")

    __table_args__ = (
        Index("idx_tenants_slug", "slug"),
    )

    def __repr__(self) -> str:
        return f"<Tenant {self.name}>"
