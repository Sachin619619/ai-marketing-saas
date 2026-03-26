from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db
from app.deps import get_current_user, get_current_tenant
from app.models.user import User
from app.models.tenant import Tenant
from app.models.onboarding import OnboardingResponse
from app.schemas.onboarding import (
    OnboardingCreate,
    OnboardingUpdate,
    OnboardingRead,
    OnboardingStatus,
    OnboardingStepBusinessInfo,
    OnboardingStepAudience,
    OnboardingStepBudget,
    OnboardingStepGoals,
)

router = APIRouter(prefix="/api/v1/onboarding", tags=["onboarding"])


@router.post("/start", response_model=OnboardingRead, status_code=status.HTTP_201_CREATED)
async def start_onboarding(
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Start the onboarding flow for the current tenant."""
    # Check if already started
    existing = await db.execute(
        select(OnboardingResponse).where(OnboardingResponse.tenant_id == tenant.id)
    )
    existing_response = existing.scalar_one_or_none()
    if existing_response:
        return OnboardingRead.model_validate(existing_response)

    onboarding = OnboardingResponse(
        tenant_id=tenant.id,
        completion_status="in_progress",
    )
    db.add(onboarding)
    await db.commit()
    await db.refresh(onboarding)
    return OnboardingRead.model_validate(onboarding)


@router.put("/step/{step}", response_model=OnboardingRead)
async def submit_onboarding_step(
    step: int,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
    business_info: OnboardingStepBusinessInfo = None,
    audience: OnboardingStepAudience = None,
    budget: OnboardingStepBudget = None,
    goals: OnboardingStepGoals = None,
):
    """Submit an onboarding step (1=business, 2=audience, 3=budget, 4=goals)."""
    if step < 1 or step > 4:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid step")

    result = await db.execute(
        select(OnboardingResponse).where(OnboardingResponse.tenant_id == tenant.id)
    )
    onboarding = result.scalar_one_or_none()
    if not onboarding:
        # Auto-create if not exists
        onboarding = OnboardingResponse(tenant_id=tenant.id)
        db.add(onboarding)
        await db.flush()

    if step == 1 and business_info:
        onboarding.business_name = business_info.business_name
        onboarding.business_type = business_info.business_type
        onboarding.industry = business_info.industry
        onboarding.business_description = business_info.business_description
    elif step == 2 and audience:
        onboarding.target_audience_description = audience.target_audience_description
        onboarding.audience_age_range = audience.audience_age_range
        onboarding.audience_locations = audience.audience_locations
        onboarding.audience_interests = audience.audience_interests
        onboarding.pain_points = audience.pain_points
        onboarding.competitors = audience.competitors
    elif step == 3 and budget:
        onboarding.monthly_marketing_budget_cents = budget.monthly_marketing_budget_cents
        onboarding.preferred_channels = budget.preferred_channels
        onboarding.current_marketing_channels = budget.current_marketing_channels
        onboarding.has_google_ads_account = budget.has_google_ads_account
        onboarding.has_linkedin_ads_account = budget.has_linkedin_ads_account
        onboarding.has_analytics = budget.has_analytics
    elif step == 4 and goals:
        onboarding.primary_goals = goals.primary_goals
        onboarding.secondary_goals = goals.secondary_goals

    await db.commit()
    await db.refresh(onboarding)
    return OnboardingRead.model_validate(onboarding)


@router.get("/status", response_model=OnboardingStatus)
async def get_onboarding_status(
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Get current onboarding status."""
    result = await db.execute(
        select(OnboardingResponse).where(OnboardingResponse.tenant_id == tenant.id)
    )
    onboarding = result.scalar_one_or_none()

    if not onboarding:
        return OnboardingStatus(
            current_step=0,
            total_steps=4,
            completion_status="not_started",
            is_complete=False,
            icp_generated=False,
        )

    is_complete = onboarding.completion_status == "completed"
    icp_generated = onboarding.icp_json is not None

    # Determine current step
    current_step = 1
    if onboarding.business_name:
        current_step = 2
    if onboarding.target_audience_description or onboarding.audience_locations:
        current_step = 3
    if onboarding.primary_goals or onboarding.secondary_goals:
        current_step = 4

    return OnboardingStatus(
        current_step=current_step,
        total_steps=4,
        completion_status=onboarding.completion_status,
        is_complete=is_complete,
        icp_generated=icp_generated,
    )


@router.post("/complete", response_model=OnboardingRead)
async def complete_onboarding(
    background_tasks: BackgroundTasks,
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Trigger ICP generation and mark onboarding as complete."""
    result = await db.execute(
        select(OnboardingResponse).where(OnboardingResponse.tenant_id == tenant.id)
    )
    onboarding = result.scalar_one_or_none()

    if not onboarding:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Onboarding not started",
        )

    if not onboarding.business_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please complete business info step first",
        )

    onboarding.completion_status = "completed"
    from datetime import datetime, timezone
    onboarding.completed_at = datetime.now(timezone.utc)

    await db.commit()
    await db.refresh(onboarding)

    # TODO: Queue Celery task for ICP generation
    # generate_icp_and_strategy.delay(tenant.id)

    return OnboardingRead.model_validate(onboarding)


@router.get("/icp")
async def get_icp(
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Get the generated ICP."""
    result = await db.execute(
        select(OnboardingResponse).where(OnboardingResponse.tenant_id == tenant.id)
    )
    onboarding = result.scalar_one_or_none()

    if not onboarding:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Onboarding not found")

    if not onboarding.icp_json:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="ICP not generated yet",
        )

    return onboarding.icp_json


@router.get("", response_model=OnboardingRead)
async def get_onboarding(
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Get current onboarding response."""
    result = await db.execute(
        select(OnboardingResponse).where(OnboardingResponse.tenant_id == tenant.id)
    )
    onboarding = result.scalar_one_or_none()

    if not onboarding:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Onboarding not found")

    return OnboardingRead.model_validate(onboarding)
