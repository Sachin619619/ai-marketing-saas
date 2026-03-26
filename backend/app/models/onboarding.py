import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Boolean, Integer, Text, Index, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB, ARRAY
from sqlalchemy.orm import relationship, Mapped, mapped_column
from typing import Optional, List

from app.database import Base


class OnboardingResponse(Base):
    __tablename__ = "onboarding_responses"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    tenant_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("tenants.id", ondelete="CASCADE"), unique=True, nullable=False
    )

    # Business Info
    business_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    business_type: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    industry: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    business_description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Audience
    target_audience_description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    audience_age_range: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    audience_locations: Mapped[Optional[List[str]]] = mapped_column(ARRAY(Text), nullable=True)
    audience_interests: Mapped[Optional[List[str]]] = mapped_column(ARRAY(Text), nullable=True)
    pain_points: Mapped[Optional[List[str]]] = mapped_column(ARRAY(Text), nullable=True)
    competitors: Mapped[Optional[List[str]]] = mapped_column(ARRAY(Text), nullable=True)

    # Budget & Goals
    monthly_marketing_budget_cents: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    primary_goals: Mapped[Optional[List[str]]] = mapped_column(ARRAY(Text), nullable=True)
    secondary_goals: Mapped[Optional[List[str]]] = mapped_column(ARRAY(Text), nullable=True)
    preferred_channels: Mapped[Optional[List[str]]] = mapped_column(ARRAY(Text), nullable=True)
    current_marketing_channels: Mapped[Optional[List[str]]] = mapped_column(ARRAY(Text), nullable=True)

    # Integrations
    has_google_ads_account: Mapped[bool] = mapped_column(Boolean, default=False)
    has_linkedin_ads_account: Mapped[bool] = mapped_column(Boolean, default=False)
    has_analytics: Mapped[bool] = mapped_column(Boolean, default=False)

    # AI Generated
    icp_json: Mapped[Optional[dict]] = mapped_column(JSONB, nullable=True)

    # Status
    completion_status: Mapped[str] = mapped_column(String(20), default="in_progress")
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow
    )

    # Relationships
    tenant = relationship("Tenant", back_populates="onboarding_response")

    __table_args__ = (
        Index("idx_onboarding_tenant_id", "tenant_id"),
    )

    def __repr__(self) -> str:
        return f"<OnboardingResponse tenant_id={self.tenant_id} status={self.completion_status}>"
