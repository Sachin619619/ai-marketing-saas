"""
Strategy API Routes
"""
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from typing import Optional
from uuid import UUID

from app.database import get_db
from app.deps import get_current_user, get_current_tenant
from app.models.user import User
from app.models.tenant import Tenant
from app.models.strategy import Strategy, FunnelStep, ChannelAllocation
from app.models.onboarding import OnboardingResponse
from app.schemas.strategy import (
    StrategyGenerate,
    StrategyICP,
    StrategyRead,
    StrategyList,
    StrategyDetail,
    FunnelStepRead,
    ChannelAllocationRead,
)
from app.core.rbac import PermissionChecker
from app.agents.strategy_generator import generate_icp, generate_strategy, regenerate_strategy

router = APIRouter(prefix="/api/v1/strategy", tags=["strategy"])


@router.post("/icp", status_code=status.HTTP_202_ACCEPTED)
async def trigger_icp_generation(
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Trigger ICP generation for the current tenant."""
    # Trigger async Celery task
    generate_icp.delay(str(tenant.id))

    return {
        "message": "ICP generation started",
        "status": "processing",
        "tenant_id": str(tenant.id),
    }


@router.post("", status_code=status.HTTP_202_ACCEPTED)
async def trigger_strategy_generation(
    request: StrategyGenerate,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Trigger full strategy generation for the current tenant."""
    # Trigger async Celery task
    task = generate_strategy.delay(str(tenant.id))

    return {
        "message": "Strategy generation started",
        "status": "processing",
        "task_id": task.id,
        "tenant_id": str(tenant.id),
    }


@router.get("", response_model=StrategyList)
async def get_strategies(
    page: int = 1,
    size: int = 10,
    status_filter: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Get all strategies for the current tenant."""
    query = select(Strategy).where(Strategy.tenant_id == tenant.id)

    if status_filter:
        query = query.where(Strategy.status == status_filter)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar()

    # Paginate
    query = query.order_by(Strategy.created_at.desc())
    query = query.offset((page - 1) * size).limit(size)

    result = await db.execute(query)
    strategies = result.scalars().all()

    return StrategyList(
        items=[StrategyRead.model_validate(s) for s in strategies],
        total=total,
        page=page,
        size=size,
    )


@router.get("/current")
async def get_current_strategy(
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Get the most recent active strategy for the current tenant."""
    result = await db.execute(
        select(Strategy)
        .where(Strategy.tenant_id == tenant.id)
        .order_by(Strategy.created_at.desc())
        .limit(1)
    )
    strategy = result.scalar_one_or_none()

    if not strategy:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No strategy found",
        )

    # Get funnel steps and channel allocations
    funnel_result = await db.execute(
        select(FunnelStep)
        .where(FunnelStep.strategy_id == strategy.id)
        .order_by(FunnelStep.step_order)
    )
    funnel_steps = funnel_result.scalars().all()

    alloc_result = await db.execute(
        select(ChannelAllocation)
        .where(ChannelAllocation.strategy_id == strategy.id)
        .order_by(ChannelAllocation.priority)
    )
    channel_allocs = alloc_result.scalars().all()

    return StrategyDetail(
        strategy=StrategyRead.model_validate(strategy),
        funnel_steps=[FunnelStepRead.model_validate(f) for f in funnel_steps],
        channel_allocations=[ChannelAllocationRead.model_validate(c) for c in channel_allocs],
    )


@router.get("/{strategy_id}", response_model=StrategyDetail)
async def get_strategy(
    strategy_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Get a specific strategy by ID."""
    result = await db.execute(
        select(Strategy)
        .where(Strategy.id == strategy_id, Strategy.tenant_id == tenant.id)
    )
    strategy = result.scalar_one_or_none()

    if not strategy:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Strategy not found",
        )

    # Get funnel steps and channel allocations
    funnel_result = await db.execute(
        select(FunnelStep)
        .where(FunnelStep.strategy_id == strategy.id)
        .order_by(FunnelStep.step_order)
    )
    funnel_steps = funnel_result.scalars().all()

    alloc_result = await db.execute(
        select(ChannelAllocation)
        .where(ChannelAllocation.strategy_id == strategy.id)
        .order_by(ChannelAllocation.priority)
    )
    channel_allocs = alloc_result.scalars().all()

    return StrategyDetail(
        strategy=StrategyRead.model_validate(strategy),
        funnel_steps=[FunnelStepRead.model_validate(f) for f in funnel_steps],
        channel_allocations=[ChannelAllocationRead.model_validate(c) for c in channel_allocs],
    )


@router.post("/{strategy_id}/regenerate", status_code=status.HTTP_202_ACCEPTED)
async def regenerate_strategy_endpoint(
    strategy_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Regenerate an existing strategy."""
    result = await db.execute(
        select(Strategy).where(
            Strategy.id == strategy_id,
            Strategy.tenant_id == tenant.id,
        )
    )
    strategy = result.scalar_one_or_none()

    if not strategy:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Strategy not found",
        )

    # Trigger async Celery task
    task = regenerate_strategy.delay(str(strategy_id))

    return {
        "message": "Strategy regeneration started",
        "status": "processing",
        "task_id": task.id,
        "strategy_id": str(strategy_id),
    }


@router.patch("/{strategy_id}/approve")
async def approve_strategy(
    strategy_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Approve a strategy."""
    result = await db.execute(
        select(Strategy).where(
            Strategy.id == strategy_id,
            Strategy.tenant_id == tenant.id,
        )
    )
    strategy = result.scalar_one_or_none()

    if not strategy:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Strategy not found",
        )

    strategy.status = "approved"
    await db.commit()

    return {"message": "Strategy approved", "strategy_id": str(strategy_id)}


@router.get("/{strategy_id}/funnel")
async def get_strategy_funnel(
    strategy_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Get funnel steps for a strategy."""
    result = await db.execute(
        select(FunnelStep)
        .where(FunnelStep.strategy_id == strategy_id)
        .order_by(FunnelStep.step_order)
    )
    steps = result.scalars().all()

    return [FunnelStepRead.model_validate(s) for s in steps]


@router.get("/{strategy_id}/channels")
async def get_strategy_channels(
    strategy_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Get channel allocations for a strategy."""
    result = await db.execute(
        select(ChannelAllocation)
        .where(ChannelAllocation.strategy_id == strategy_id)
        .order_by(ChannelAllocation.priority)
    )
    allocations = result.scalars().all()

    return [ChannelAllocationRead.model_validate(a) for a in allocations]
