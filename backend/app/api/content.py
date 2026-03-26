"""
Content API Routes
"""
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from typing import Optional
from uuid import UUID
from datetime import datetime

from app.database import get_db
from app.deps import get_current_user, get_current_tenant
from app.models.user import User
from app.models.tenant import Tenant
from app.models.content import Content, ContentVersion
from app.schemas.content import (
    ContentGenerate,
    BlogGenerate,
    LinkedInGenerate,
    AdGenerate,
    ContentUpdate,
    ContentRead,
    ContentList,
    ContentVersionRead,
)
from app.agents.content_generator import generate_content, generate_ad_copy

router = APIRouter(prefix="/api/v1/content", tags=["content"])


@router.post("/blog", status_code=status.HTTP_202_ACCEPTED)
async def generate_blog_post(
    request: BlogGenerate,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
):
    """Generate an SEO-optimized blog post."""
    task = generate_content.apply_async(
        kwargs={
            "tenant_id": str(tenant.id),
            "content_type": "blog",
            "topic": request.topic,
            "keywords": request.keywords,
            "strategy_id": str(request.strategy_id) if request.strategy_id else None,
            "tone": request.tone,
            "length": request.length,
        }
    )

    return {
        "message": "Blog post generation started",
        "status": "processing",
        "task_id": task.id,
    }


@router.post("/linkedin", status_code=status.HTTP_202_ACCEPTED)
async def generate_linkedin_post(
    request: LinkedInGenerate,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
):
    """Generate a LinkedIn post."""
    task = generate_content.apply_async(
        kwargs={
            "tenant_id": str(tenant.id),
            "content_type": "linkedin",
            "topic": request.topic,
            "tone": request.tone,
        }
    )

    return {
        "message": "LinkedIn post generation started",
        "status": "processing",
        "task_id": task.id,
    }


@router.post("/ads", status_code=status.HTTP_202_ACCEPTED)
async def generate_ad_copies(
    request: AdGenerate,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
):
    """Generate ad copy variations."""
    task = generate_ad_copy.apply_async(
        kwargs={
            "tenant_id": str(tenant.id),
            "campaign_id": str(request.campaign_id),
            "ad_type": request.ad_type,
        }
    )

    return {
        "message": "Ad copy generation started",
        "status": "processing",
        "task_id": task.id,
        "variations": request.variations,
    }


@router.get("", response_model=ContentList)
async def list_content(
    page: int = 1,
    size: int = 10,
    content_type: Optional[str] = None,
    status_filter: Optional[str] = None,
    search: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """List all content for the current tenant."""
    query = select(Content).where(Content.tenant_id == tenant.id)

    if content_type:
        query = query.where(Content.content_type == content_type)

    if status_filter:
        query = query.where(Content.status == status_filter)

    if search:
        query = query.where(
            or_(
                Content.title.ilike(f"%{search}%"),
                Content.body.ilike(f"%{search}%"),
            )
        )

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar()

    # Paginate
    query = query.order_by(Content.created_at.desc())
    query = query.offset((page - 1) * size).limit(size)

    result = await db.execute(query)
    contents = result.scalars().all()

    return ContentList(
        items=[ContentRead.model_validate(c) for c in contents],
        total=total,
        page=page,
        size=size,
    )


@router.post("")
async def create_content(
    request: ContentGenerate,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Create content directly (without AI generation)."""
    content = Content(
        tenant_id=tenant.id,
        content_type=request.content_type,
        title=request.topic,
        body="",
        target_keyword=", ".join(request.keywords) if request.keywords else None,
        strategy_id=request.strategy_id,
        created_by=current_user.id,
    )
    db.add(content)
    await db.commit()
    await db.refresh(content)

    return ContentRead.model_validate(content)


@router.get("/{content_id}", response_model=ContentRead)
async def get_content(
    content_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Get a specific content item."""
    result = await db.execute(
        select(Content).where(
            Content.id == content_id,
            Content.tenant_id == tenant.id,
        )
    )
    content = result.scalar_one_or_none()

    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found",
        )

    return ContentRead.model_validate(content)


@router.patch("/{content_id}")
async def update_content(
    content_id: UUID,
    request: ContentUpdate,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Update content."""
    result = await db.execute(
        select(Content).where(
            Content.id == content_id,
            Content.tenant_id == tenant.id,
        )
    )
    content = result.scalar_one_or_none()

    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found",
        )

    # Update fields
    update_data = request.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(content, field, value)

    await db.commit()
    await db.refresh(content)

    return ContentRead.model_validate(content)


@router.delete("/{content_id}")
async def delete_content(
    content_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Delete content."""
    result = await db.execute(
        select(Content).where(
            Content.id == content_id,
            Content.tenant_id == tenant.id,
        )
    )
    content = result.scalar_one_or_none()

    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found",
        )

    await db.delete(content)
    await db.commit()

    return {"message": "Content deleted"}


@router.post("/{content_id}/versions")
async def save_content_version(
    content_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Save a new version of content."""
    result = await db.execute(
        select(Content).where(
            Content.id == content_id,
            Content.tenant_id == tenant.id,
        )
    )
    content = result.scalar_one_or_none()

    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found",
        )

    # Increment version
    new_version = content.version + 1

    # Save version
    version = ContentVersion(
        content_id=content.id,
        version=new_version,
        title=content.title,
        body=content.body,
        change_summary=f"Auto-saved version {new_version}",
        created_by=current_user.id,
    )
    db.add(version)

    # Update content version
    content.version = new_version

    await db.commit()
    await db.refresh(content)

    return ContentRead.model_validate(content)


@router.get("/{content_id}/versions")
async def list_content_versions(
    content_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """List all versions of content."""
    # Verify ownership
    result = await db.execute(
        select(Content).where(
            Content.id == content_id,
            Content.tenant_id == tenant.id,
        )
    )
    if not result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found",
        )

    version_result = await db.execute(
        select(ContentVersion)
        .where(ContentVersion.content_id == content_id)
        .order_by(ContentVersion.version.desc())
    )
    versions = version_result.scalars().all()

    return [ContentVersionRead.model_validate(v) for v in versions]


@router.post("/{content_id}/publish")
async def publish_content(
    content_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Publish content."""
    result = await db.execute(
        select(Content).where(
            Content.id == content_id,
            Content.tenant_id == tenant.id,
        )
    )
    content = result.scalar_one_or_none()

    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found",
        )

    content.status = "published"
    content.published_at = datetime.utcnow()

    await db.commit()
    await db.refresh(content)

    return ContentRead.model_validate(content)


@router.post("/{content_id}/schedule")
async def schedule_content(
    content_id: UUID,
    scheduled_at: datetime,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Schedule content for publishing."""
    result = await db.execute(
        select(Content).where(
            Content.id == content_id,
            Content.tenant_id == tenant.id,
        )
    )
    content = result.scalar_one_or_none()

    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found",
        )

    content.status = "scheduled"
    content.scheduled_at = scheduled_at

    await db.commit()
    await db.refresh(content)

    return ContentRead.model_validate(content)
