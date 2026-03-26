from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.database import get_db
from app.deps import get_current_user, get_current_tenant
from app.models.user import User
from app.models.tenant import Tenant
from app.models.lead import Lead
from app.models.campaign import Campaign
from app.schemas.tenant import TenantRead, TenantUpdate, TenantWithStats
from app.schemas.user import UserRead
from typing import List

router = APIRouter(prefix="/api/v1/tenants", tags=["tenants"])


@router.get("/me", response_model=TenantRead)
async def get_current_tenant_info(
    tenant: Tenant = Depends(get_current_tenant),
):
    """Get current tenant information."""
    return TenantRead.model_validate(tenant)


@router.patch("/me", response_model=TenantRead)
async def update_current_tenant(
    updates: TenantUpdate,
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Update current tenant settings."""
    update_data = updates.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(tenant, field, value)
    await db.commit()
    await db.refresh(tenant)
    return TenantRead.model_validate(tenant)


@router.get("/me/usage", response_model=TenantWithStats)
async def get_tenant_usage(
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Get usage stats compared to plan limits."""
    # Count users
    user_count_result = await db.execute(
        select(func.count(User.id)).where(User.tenant_id == tenant.id)
    )
    user_count = user_count_result.scalar() or 0

    # Count leads
    lead_count_result = await db.execute(
        select(func.count(Lead.id)).where(Lead.tenant_id == tenant.id)
    )
    lead_count = lead_count_result.scalar() or 0

    # Count campaigns
    campaign_count_result = await db.execute(
        select(func.count(Campaign.id)).where(Campaign.tenant_id == tenant.id)
    )
    campaign_count = campaign_count_result.scalar() or 0

    result = TenantWithStats.model_validate(tenant)
    result.user_count = user_count
    result.lead_count = lead_count
    result.campaign_count = campaign_count
    return result


@router.get("/members", response_model=List[UserRead])
async def list_tenant_members(
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """List all team members in the tenant."""
    result = await db.execute(
        select(User)
        .where(User.tenant_id == tenant.id)
        .order_by(User.created_at)
    )
    users = result.scalars().all()
    return [UserRead.model_validate(u) for u in users]


@router.patch("/members/{user_id}", response_model=UserRead)
async def update_tenant_member(
    user_id: str,
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Update a team member's role/status."""
    from uuid import UUID
    try:
        uid = UUID(user_id)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid user ID")

    result = await db.execute(
        select(User).where(User.id == uid, User.tenant_id == tenant.id)
    )
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    # TODO: Update role from roles table
    return UserRead.model_validate(user)


@router.delete("/members/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_tenant_member(
    user_id: str,
    tenant: Tenant = Depends(get_current_tenant),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Remove a team member from the tenant."""
    from uuid import UUID
    try:
        uid = UUID(user_id)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid user ID")

    if str(current_user.id) == user_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot remove yourself")

    result = await db.execute(
        select(User).where(User.id == uid, User.tenant_id == tenant.id)
    )
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    await db.delete(user)
    await db.commit()
