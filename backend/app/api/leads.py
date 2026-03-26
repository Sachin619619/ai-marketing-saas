"""
Lead CRM API Routes
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_, and_
from typing import Optional
from uuid import UUID
from datetime import datetime, timedelta, timezone

from app.database import get_db
from app.deps import get_current_user, get_current_tenant
from app.models.user import User
from app.models.tenant import Tenant
from app.models.lead import Lead, LeadActivity, LeadScore
from app.schemas.lead import (
    LeadCreate,
    LeadUpdate,
    LeadRead,
    LeadList,
    LeadDetail,
    LeadActivityCreate,
    LeadActivityRead,
    LeadScoreRead,
    LeadScoreResponse,
    LeadFilter,
)
from app.agents.optimizer import rescore_leads

router = APIRouter(prefix="/api/v1/leads", tags=["leads"])


@router.get("", response_model=LeadList)
async def list_leads(
    page: int = 1,
    size: int = 20,
    status_filter: Optional[str] = Query(None, alias="status"),
    lifecycle_stage: Optional[str] = None,
    lead_grade: Optional[str] = None,
    source: Optional[str] = None,
    owner_id: Optional[UUID] = None,
    search: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """List all leads with pagination and filters."""
    query = select(Lead).where(Lead.tenant_id == tenant.id)

    if status_filter:
        query = query.where(Lead.status == status_filter)

    if lifecycle_stage:
        query = query.where(Lead.lifecycle_stage == lifecycle_stage)

    if lead_grade:
        query = query.where(Lead.lead_grade == lead_grade)

    if source:
        query = query.where(Lead.source == source)

    if owner_id:
        query = query.where(Lead.owner_id == owner_id)

    if search:
        search_term = f"%{search}%"
        query = query.where(
            or_(
                Lead.email.ilike(search_term),
                Lead.first_name.ilike(search_term),
                Lead.last_name.ilike(search_term),
                Lead.company_name.ilike(search_term),
            )
        )

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar()

    # Paginate
    query = query.order_by(Lead.created_at.desc())
    query = query.offset((page - 1) * size).limit(size)

    result = await db.execute(query)
    leads = result.scalars().all()

    return LeadList(
        items=[LeadRead.model_validate(l) for l in leads],
        total=total,
        page=page,
        size=size,
    )


@router.post("", status_code=status.HTTP_201_CREATED, response_model=LeadRead)
async def create_lead(
    request: LeadCreate,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Create a new lead manually."""
    # Check for duplicate email
    existing = await db.execute(
        select(Lead).where(
            and_(
                Lead.tenant_id == tenant.id,
                Lead.email == request.email,
            )
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Lead with this email already exists",
        )

    lead = Lead(
        tenant_id=tenant.id,
        **request.model_dump(),
    )
    db.add(lead)
    await db.flush()

    # Add creation activity
    activity = LeadActivity(
        lead_id=lead.id,
        activity_type="lead_created",
        description="Lead created manually",
        created_by=current_user.id,
    )
    db.add(activity)

    await db.commit()
    await db.refresh(lead)

    return LeadRead.model_validate(lead)


@router.get("/{lead_id}", response_model=LeadDetail)
async def get_lead(
    lead_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Get lead detail with activities and score."""
    result = await db.execute(
        select(Lead).where(
            Lead.id == lead_id,
            Lead.tenant_id == tenant.id,
        )
    )
    lead = result.scalar_one_or_none()

    if not lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found",
        )

    # Get activities
    activity_result = await db.execute(
        select(LeadActivity)
        .where(LeadActivity.lead_id == lead_id)
        .order_by(LeadActivity.created_at.desc())
        .limit(50)
    )
    activities = activity_result.scalars().all()

    # Get latest score
    score_result = await db.execute(
        select(LeadScore)
        .where(LeadScore.lead_id == lead_id)
        .order_by(LeadScore.calculated_at.desc())
        .limit(1)
    )
    latest_score = score_result.scalar_one_or_none()

    return LeadDetail(
        lead=LeadRead.model_validate(lead),
        activities=[LeadActivityRead.model_validate(a) for a in activities],
        latest_score=LeadScoreRead.model_validate(latest_score) if latest_score else None,
    )


@router.patch("/{lead_id}")
async def update_lead(
    lead_id: UUID,
    request: LeadUpdate,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Update a lead."""
    result = await db.execute(
        select(Lead).where(
            Lead.id == lead_id,
            Lead.tenant_id == tenant.id,
        )
    )
    lead = result.scalar_one_or_none()

    if not lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found",
        )

    # Track status change
    old_status = lead.status
    update_data = request.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(lead, field, value)

    # Add activity for status change
    if "status" in update_data and update_data["status"] != old_status:
        activity = LeadActivity(
            lead_id=lead.id,
            activity_type="status_change",
            description=f"Status changed from {old_status} to {update_data['status']}",
            created_by=current_user.id,
            metadata={"old_status": old_status, "new_status": update_data["status"]},
        )
        db.add(activity)

    await db.commit()
    await db.refresh(lead)

    return LeadRead.model_validate(lead)


@router.delete("/{lead_id}")
async def delete_lead(
    lead_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Delete a lead."""
    result = await db.execute(
        select(Lead).where(
            Lead.id == lead_id,
            Lead.tenant_id == tenant.id,
        )
    )
    lead = result.scalar_one_or_none()

    if not lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found",
        )

    await db.delete(lead)
    await db.commit()

    return {"message": "Lead deleted"}


@router.post("/{lead_id}/activities", response_model=LeadActivityRead)
async def add_lead_activity(
    lead_id: UUID,
    request: LeadActivityCreate,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Add an activity to a lead."""
    # Verify lead ownership
    result = await db.execute(
        select(Lead).where(
            Lead.id == lead_id,
            Lead.tenant_id == tenant.id,
        )
    )
    lead = result.scalar_one_or_none()

    if not lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found",
        )

    activity = LeadActivity(
        lead_id=lead_id,
        activity_type=request.activity_type,
        description=request.description,
        metadata=request.metadata,
        created_by=current_user.id,
    )
    db.add(activity)

    # Update last_contacted_at for relevant activities
    if request.activity_type in ["email_sent", "email_opened", "call", "meeting", "note"]:
        lead.last_contacted_at = datetime.now(timezone.utc)

    await db.commit()
    await db.refresh(activity)

    return LeadActivityRead.model_validate(activity)


@router.get("/{lead_id}/activities")
async def list_lead_activities(
    lead_id: UUID,
    page: int = 1,
    size: int = 20,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """List all activities for a lead."""
    # Verify lead ownership
    result = await db.execute(
        select(Lead).where(
            Lead.id == lead_id,
            Lead.tenant_id == tenant.id,
        )
    )
    if not result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found",
        )

    activity_result = await db.execute(
        select(LeadActivity)
        .where(LeadActivity.lead_id == lead_id)
        .order_by(LeadActivity.created_at.desc())
        .offset((page - 1) * size)
        .limit(size)
    )
    activities = activity_result.scalars().all()

    return [LeadActivityRead.model_validate(a) for a in activities]


@router.get("/{lead_id}/score", response_model=LeadScoreResponse)
async def get_lead_score(
    lead_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Get AI lead score breakdown."""
    result = await db.execute(
        select(Lead).where(
            Lead.id == lead_id,
            Lead.tenant_id == tenant.id,
        )
    )
    lead = result.scalar_one_or_none()

    if not lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found",
        )

    # Get latest score
    score_result = await db.execute(
        select(LeadScore)
        .where(LeadScore.lead_id == lead_id)
        .order_by(LeadScore.calculated_at.desc())
        .limit(1)
    )
    score = score_result.scalar_one_or_none()

    if not score:
        return LeadScoreResponse(
            lead_id=lead_id,
            total_score=lead.lead_score or 0,
            grade=lead.lead_grade or "D",
            breakdown={"demographic": 0, "behavioral": 0, "engagement": 0},
        )

    return LeadScoreResponse(
        lead_id=lead_id,
        total_score=score.total_score,
        grade=score.grade or "D",
        breakdown=score.score_breakdown,
        scoring_model_version=score.scoring_model_version or "1.0",
    )


@router.post("/{lead_id}/rescore", status_code=status.HTTP_202_ACCEPTED)
async def rescore_lead(
    lead_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Trigger AI rescore for a lead."""
    # Verify lead ownership
    result = await db.execute(
        select(Lead).where(
            Lead.id == lead_id,
            Lead.tenant_id == tenant.id,
        )
    )
    lead = result.scalar_one_or_none()

    if not lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found",
        )

    # Trigger async rescore
    rescore_leads.delay(str(tenant.id), str(lead_id))

    return {
        "message": "Lead rescore initiated",
        "lead_id": str(lead_id),
    }
