"""
Notifications API Routes
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, update
from typing import List
from uuid import UUID
from datetime import datetime, timezone

from app.database import get_db
from app.deps import get_current_user, get_current_tenant
from app.models.user import User
from app.models.tenant import Tenant
from app.models.events import Notification

router = APIRouter(prefix="/api/v1/notifications", tags=["notifications"])


class NotificationRead(BaseModel):
    id: UUID
    tenant_id: UUID
    user_id: UUID
    type: str
    title: str
    message: Optional[str] = None
    data: dict = {}
    read: bool
    delivered: bool
    created_at: datetime

    model_config = {"from_attributes": True}


from typing import Optional
from pydantic import BaseModel


class NotificationResponse(BaseModel):
    items: List[NotificationRead]
    total: int
    unread_count: int


@router.get("", response_model=NotificationResponse)
async def list_notifications(
    page: int = 1,
    size: int = 20,
    unread_only: bool = False,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """List notifications for the current user."""
    query = select(Notification).where(
        and_(
            Notification.tenant_id == tenant.id,
            Notification.user_id == current_user.id,
        )
    )

    if unread_only:
        query = query.where(Notification.read == False)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar()

    # Count unread
    unread_result = await db.execute(
        select(func.count(Notification.id)).where(
            and_(
                Notification.tenant_id == tenant.id,
                Notification.user_id == current_user.id,
                Notification.read == False,
            )
        )
    )
    unread_count = unread_result.scalar() or 0

    # Paginate
    query = query.order_by(Notification.created_at.desc())
    query = query.offset((page - 1) * size).limit(size)

    result = await db.execute(query)
    notifications = result.scalars().all()

    return NotificationResponse(
        items=[NotificationRead.model_validate(n) for n in notifications],
        total=total,
        unread_count=unread_count,
    )


@router.patch("/{notification_id}/read")
async def mark_notification_read(
    notification_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Mark a notification as read."""
    result = await db.execute(
        select(Notification).where(
            and_(
                Notification.id == notification_id,
                Notification.tenant_id == tenant.id,
                Notification.user_id == current_user.id,
            )
        )
    )
    notification = result.scalar_one_or_none()

    if not notification:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found",
        )

    notification.read = True
    notification.read_at = datetime.now(timezone.utc)

    await db.commit()

    return {"message": "Notification marked as read"}


@router.post("/mark-all-read")
async def mark_all_notifications_read(
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Mark all notifications as read."""
    stmt = (
        update(Notification)
        .where(
            and_(
                Notification.tenant_id == tenant.id,
                Notification.user_id == current_user.id,
                Notification.read == False,
            )
        )
        .values(read=True, read_at=datetime.now(timezone.utc))
    )
    await db.execute(stmt)
    await db.commit()

    return {"message": "All notifications marked as read"}


@router.delete("/{notification_id}")
async def delete_notification(
    notification_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Delete a notification."""
    result = await db.execute(
        select(Notification).where(
            and_(
                Notification.id == notification_id,
                Notification.tenant_id == tenant.id,
                Notification.user_id == current_user.id,
            )
        )
    )
    notification = result.scalar_one_or_none()

    if not notification:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found",
        )

    await db.delete(notification)
    await db.commit()

    return {"message": "Notification deleted"}
