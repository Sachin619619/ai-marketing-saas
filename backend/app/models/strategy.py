import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Integer, Text, ForeignKey, Index
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship, Mapped, mapped_column
from typing import Optional, List

from app.database import Base


class Strategy(Base):
    __tablename__ = "strategies"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    tenant_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    icp_json: Mapped[dict] = mapped_column(JSONB, nullable=False)
    funnel_plan: Mapped[dict] = mapped_column(JSONB, nullable=False)
    channel_allocations: Mapped[dict] = mapped_column(JSONB, nullable=False)
    recommended_tools: Mapped[dict] = mapped_column(JSONB, default=list)
    timeline_weeks: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    kpis: Mapped[dict] = mapped_column(JSONB, default=dict)
    status: Mapped[str] = mapped_column(String(20), default="draft")
    generated_by: Mapped[str] = mapped_column(String(20), default="ai")
    version: Mapped[int] = mapped_column(Integer, default=1)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow
    )

    # Relationships
    tenant = relationship("Tenant", back_populates="strategies")
    funnel_steps = relationship("FunnelStep", back_populates="strategy", lazy="selectin")
    channel_allocation_records = relationship("ChannelAllocation", back_populates="strategy", lazy="selectin")
    contents = relationship("Content", back_populates="strategy")
    campaigns = relationship("Campaign", back_populates="strategy")

    __table_args__ = (
        Index("idx_strategies_tenant_id", "tenant_id"),
        Index("idx_strategies_status", "status"),
    )

    def __repr__(self) -> str:
        return f"<Strategy {self.name} ({self.status})>"


class FunnelStep(Base):
    __tablename__ = "funnel_steps"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    strategy_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("strategies.id", ondelete="CASCADE"), nullable=False
    )
    step_order: Mapped[int] = mapped_column(Integer, nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    stage: Mapped[str] = mapped_column(String(50), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    target_actions: Mapped[Optional[List[str]]] = mapped_column(JSONB, default=list)
    recommended_channels: Mapped[Optional[List[str]]] = mapped_column(JSONB, default=list)
    kpis: Mapped[dict] = mapped_column(JSONB, default=dict)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow
    )

    # Relationships
    strategy = relationship("Strategy", back_populates="funnel_steps")

    def __repr__(self) -> str:
        return f"<FunnelStep {self.name}>"


class ChannelAllocation(Base):
    __tablename__ = "channel_allocations"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    strategy_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("strategies.id", ondelete="CASCADE"), nullable=False
    )
    channel: Mapped[str] = mapped_column(String(50), nullable=False)
    budget_percentage: Mapped[float] = mapped_column(nullable=False)
    expected_outcomes: Mapped[dict] = mapped_column(JSONB, default=dict)
    priority: Mapped[int] = mapped_column(Integer, default=1)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow
    )

    # Relationships
    strategy = relationship("Strategy", back_populates="channel_allocation_records")

    def __repr__(self) -> str:
        return f"<ChannelAllocation {self.channel}: {self.budget_percentage}%)>"
