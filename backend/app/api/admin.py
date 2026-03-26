"""
Admin API Routes (Super Admin Only)
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Optional
from uuid import UUID

from app.database import get_db
from app.deps import get_current_user
from app.models.user import User
from app.models.tenant import Tenant
from app.models.subscription import Subscription
from app.models.events import AuditLog
from app.core.rbac import require_super_admin

router = APIRouter(prefix="/api/v1/admin", tags=["admin"])


@router.get("/users")
async def list_all_users(
    page: int = 1,
    size: int = 20,
    search: Optional[str] = None,
    current_user: User = Depends(require_super_admin()),
    db: AsyncSession = Depends(get_db),
):
    """List all users across all tenants (super admin only)."""
    query = select(User)

    if search:
        query = query.where(User.email.ilike(f"%{search}%"))

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar()

    # Paginate
    query = query.order_by(User.created_at.desc())
    query = query.offset((page - 1) * size).limit(size)

    result = await db.execute(query)
    users = result.scalars().all()

    return {
        "items": [
            {
                "id": str(u.id),
                "email": u.email,
                "first_name": u.first_name,
                "last_name": u.last_name,
                "tenant_id": str(u.tenant_id) if u.tenant_id else None,
                "is_super_admin": u.is_super_admin,
                "status": u.status,
                "created_at": u.created_at.isoformat(),
            }
            for u in users
        ],
        "total": total,
        "page": page,
        "size": size,
    }


@router.get("/tenants")
async def list_all_tenants(
    page: int = 1,
    size: int = 20,
    status_filter: Optional[str] = Query(None, alias="status"),
    current_user: User = Depends(require_super_admin()),
    db: AsyncSession = Depends(get_db),
):
    """List all tenants with stats (super admin only)."""
    query = select(Tenant)

    if status_filter:
        query = query.where(Tenant.status == status_filter)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar()

    # Paginate
    query = query.order_by(Tenant.created_at.desc())
    query = query.offset((page - 1) * size).limit(size)

    result = await db.execute(query)
    tenants = result.scalars().all()

    # Get stats for each tenant
    tenant_stats = []
    for tenant in tenants:
        # Count users
        users_result = await db.execute(
            select(func.count(User.id)).where(User.tenant_id == tenant.id)
        )
        user_count = users_result.scalar() or 0

        # Count leads
        # leads_result = await db.execute(
        #     select(func.count(Lead.id)).where(Lead.tenant_id == tenant.id)
        # )
        # lead_count = leads_result.scalar() or 0

        tenant_stats.append({
            "id": str(tenant.id),
            "name": tenant.name,
            "slug": tenant.slug,
            "plan": tenant.plan,
            "status": tenant.status,
            "user_count": user_count,
            "created_at": tenant.created_at.isoformat(),
        })

    return {
        "items": tenant_stats,
        "total": total,
        "page": page,
        "size": size,
    }


@router.get("/revenue")
async def get_revenue_metrics(
    current_user: User = Depends(require_super_admin()),
    db: AsyncSession = Depends(get_db),
):
    """Get revenue metrics across all tenants (super admin only)."""
    # Count subscriptions by plan
    subscriptions_result = await db.execute(
        select(Subscription).where(Subscription.status == "active")
    )
    subscriptions = subscriptions_result.scalars().all()

    # Would calculate MRR based on plan prices
    mrr = 0  # Would calculate from actual plan prices

    return {
        "monthly_recurring_revenue_cents": mrr,
        "active_subscriptions": len(subscriptions),
        "total_tenants": 0,  # Would query
    }


@router.patch("/users/{user_id}/role")
async def change_user_role(
    user_id: UUID,
    role: str,
    current_user: User = Depends(require_super_admin()),
    db: AsyncSession = Depends(get_db),
):
    """Change a user's role (super admin only)."""
    result = await db.execute(
        select(User).where(User.id == user_id)
    )
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    # Would update role in roles table
    # For now, just mark in user record
    user.role = role  # This would be in user_roles table
    await db.commit()

    return {"message": "User role updated", "user_id": str(user_id), "role": role}


@router.patch("/tenants/{tenant_id}/status")
async def update_tenant_status(
    tenant_id: UUID,
    status: str,
    current_user: User = Depends(require_super_admin()),
    db: AsyncSession = Depends(get_db),
):
    """Activate or suspend a tenant (super admin only)."""
    result = await db.execute(
        select(Tenant).where(Tenant.id == tenant_id)
    )
    tenant = result.scalar_one_or_none()

    if not tenant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tenant not found",
        )

    tenant.status = status
    await db.commit()

    return {"message": "Tenant status updated", "tenant_id": str(tenant_id), "status": status}


@router.get("/audit-logs")
async def get_audit_logs(
    page: int = 1,
    size: int = 50,
    tenant_id: Optional[UUID] = None,
    user_id: Optional[UUID] = None,
    action: Optional[str] = None,
    current_user: User = Depends(require_super_admin()),
    db: AsyncSession = Depends(get_db),
):
    """Get system audit logs (super admin only)."""
    query = select(AuditLog)

    if tenant_id:
        query = query.where(AuditLog.tenant_id == tenant_id)

    if user_id:
        query = query.where(AuditLog.user_id == user_id)

    if action:
        query = query.where(AuditLog.action == action)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar()

    # Paginate
    query = query.order_by(AuditLog.created_at.desc())
    query = query.offset((page - 1) * size).limit(size)

    result = await db.execute(query)
    logs = result.scalars().all()

    return {
        "items": [
            {
                "id": str(log.id),
                "tenant_id": str(log.tenant_id),
                "user_id": str(log.user_id) if log.user_id else None,
                "action": log.action,
                "resource_type": log.resource_type,
                "resource_id": str(log.resource_id) if log.resource_id else None,
                "created_at": log.created_at.isoformat(),
            }
            for log in logs
        ],
        "total": total,
        "page": page,
        "size": size,
    }
