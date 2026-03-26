"""
Campaigns API Routes
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Optional
from uuid import UUID
from datetime import datetime

from app.database import get_db
from app.deps import get_current_user, get_current_tenant
from app.models.user import User
from app.models.tenant import Tenant
from app.models.campaign import Campaign, Ad, AdGroup
from app.schemas.campaign import (
    CampaignCreate,
    CampaignUpdate,
    CampaignRead,
    CampaignDetail,
    CampaignList,
    AdCreate,
    AdRead,
    AdList,
    AdGroupCreate,
    AdGroupRead,
    CampaignPerformance,
)
from app.integrations.google_ads_client import GoogleAdsClient
from app.integrations.linkedin_ads_client import LinkedInAdsClient

router = APIRouter(prefix="/api/v1/campaigns", tags=["campaigns"])


@router.get("", response_model=CampaignList)
async def list_campaigns(
    page: int = 1,
    size: int = 10,
    campaign_type: Optional[str] = None,
    status_filter: Optional[str] = Query(None, alias="status"),
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """List all campaigns."""
    query = select(Campaign).where(Campaign.tenant_id == tenant.id)

    if campaign_type:
        query = query.where(Campaign.campaign_type == campaign_type)

    if status_filter:
        query = query.where(Campaign.status == status_filter)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar()

    # Paginate
    query = query.order_by(Campaign.created_at.desc())
    query = query.offset((page - 1) * size).limit(size)

    result = await db.execute(query)
    campaigns = result.scalars().all()

    return CampaignList(
        items=[CampaignRead.model_validate(c) for c in campaigns],
        total=total,
        page=page,
        size=size,
    )


@router.post("", status_code=status.HTTP_201_CREATED, response_model=CampaignRead)
async def create_campaign(
    request: CampaignCreate,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Create a new campaign. Creates in Google Ads/LinkedIn Ads if platform specified."""
    campaign = Campaign(
        tenant_id=tenant.id,
        name=request.name,
        campaign_type=request.campaign_type,
        strategy_id=request.strategy_id,
        budget_daily_cents=request.budget_daily_cents,
        budget_total_cents=request.budget_total_cents,
        start_date=request.start_date,
        end_date=request.end_date,
        targeting=request.targeting,
        ad_network=request.ad_network,
    )
    db.add(campaign)
    await db.flush()

    # If platform specified, create in external API
    if request.platform in ["google_ads", "linkedin_ads"]:
        # Would create via external API here
        # For now, just mark the campaign
        pass

    await db.commit()
    await db.refresh(campaign)

    return CampaignRead.model_validate(campaign)


@router.get("/{campaign_id}", response_model=CampaignDetail)
async def get_campaign(
    campaign_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Get campaign detail with performance metrics."""
    result = await db.execute(
        select(Campaign).where(
            Campaign.id == campaign_id,
            Campaign.tenant_id == tenant.id,
        )
    )
    campaign = result.scalar_one_or_none()

    if not campaign:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Campaign not found",
        )

    # Get performance from ads
    ads_result = await db.execute(
        select(Ad).where(Ad.campaign_id == campaign_id)
    )
    ads = ads_result.scalars().all()

    total_impressions = sum(a.impressions_count or 0 for a in ads)
    total_clicks = sum(a.clicks_count or 0 for a in ads)
    total_cost = sum(a.cost_cents or 0 for a in ads)
    total_conversions = sum(a.conversions_count or 0 for a in ads)

    ctr = (total_clicks / total_impressions * 100) if total_impressions > 0 else 0
    cpc = (total_cost / total_clicks) if total_clicks > 0 else 0
    cpa = (total_cost / total_conversions) if total_conversions > 0 else 0

    performance = {
        "impressions": total_impressions,
        "clicks": total_clicks,
        "cost_cents": total_cost,
        "conversions": total_conversions,
        "ctr": round(ctr, 4),
        "cpc_cents": round(cpc, 2),
        "cpa_cents": round(cpa, 2) if cpa else 0,
    }

    return CampaignDetail(
        **CampaignRead.model_validate(campaign).model_dump(),
        performance=performance,
    )


@router.patch("/{campaign_id}")
async def update_campaign(
    campaign_id: UUID,
    request: CampaignUpdate,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Update a campaign."""
    result = await db.execute(
        select(Campaign).where(
            Campaign.id == campaign_id,
            Campaign.tenant_id == tenant.id,
        )
    )
    campaign = result.scalar_one_or_none()

    if not campaign:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Campaign not found",
        )

    update_data = request.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(campaign, field, value)

    campaign.updated_at = datetime.utcnow()

    await db.commit()
    await db.refresh(campaign)

    return CampaignRead.model_validate(campaign)


@router.delete("/{campaign_id}")
async def delete_campaign(
    campaign_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Delete a campaign."""
    result = await db.execute(
        select(Campaign).where(
            Campaign.id == campaign_id,
            Campaign.tenant_id == tenant.id,
        )
    )
    campaign = result.scalar_one_or_none()

    if not campaign:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Campaign not found",
        )

    await db.delete(campaign)
    await db.commit()

    return {"message": "Campaign deleted"}


@router.post("/{campaign_id}/pause")
async def pause_campaign(
    campaign_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Pause an active campaign."""
    result = await db.execute(
        select(Campaign).where(
            Campaign.id == campaign_id,
            Campaign.tenant_id == tenant.id,
        )
    )
    campaign = result.scalar_one_or_none()

    if not campaign:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Campaign not found",
        )

    campaign.status = "paused"
    campaign.updated_at = datetime.utcnow()

    await db.commit()

    return CampaignRead.model_validate(campaign)


@router.post("/{campaign_id}/resume")
async def resume_campaign(
    campaign_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Resume a paused campaign."""
    result = await db.execute(
        select(Campaign).where(
            Campaign.id == campaign_id,
            Campaign.tenant_id == tenant.id,
        )
    )
    campaign = result.scalar_one_or_none()

    if not campaign:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Campaign not found",
        )

    campaign.status = "active"
    campaign.updated_at = datetime.utcnow()

    await db.commit()

    return CampaignRead.model_validate(campaign)


@router.get("/{campaign_id}/ads", response_model=AdList)
async def list_campaign_ads(
    campaign_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """List all ads in a campaign."""
    # Verify campaign ownership
    result = await db.execute(
        select(Campaign).where(
            Campaign.id == campaign_id,
            Campaign.tenant_id == tenant.id,
        )
    )
    if not result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Campaign not found",
        )

    ads_result = await db.execute(
        select(Ad).where(Ad.campaign_id == campaign_id)
    )
    ads = ads_result.scalars().all()

    return AdList(
        items=[AdRead.model_validate(a) for a in ads],
        total=len(ads),
    )


@router.post("/{campaign_id}/ads", status_code=status.HTTP_201_CREATED, response_model=AdRead)
async def create_ad(
    campaign_id: UUID,
    request: AdCreate,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Create an ad within a campaign."""
    # Verify campaign ownership
    result = await db.execute(
        select(Campaign).where(
            Campaign.id == campaign_id,
            Campaign.tenant_id == tenant.id,
        )
    )
    campaign = result.scalar_one_or_none()

    if not campaign:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Campaign not found",
        )

    ad = Ad(
        campaign_id=campaign_id,
        ad_type=request.ad_type,
        headline=request.headline,
        description=request.description,
        final_url=request.final_url,
        display_url=request.display_url,
        creative_json=request.creative_json,
    )
    db.add(ad)
    await db.commit()
    await db.refresh(ad)

    return AdRead.model_validate(ad)


@router.get("/{campaign_id}/stats")
async def get_campaign_stats(
    campaign_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Get campaign performance statistics."""
    # Verify campaign ownership
    result = await db.execute(
        select(Campaign).where(
            Campaign.id == campaign_id,
            Campaign.tenant_id == tenant.id,
        )
    )
    campaign = result.scalar_one_or_none()

    if not campaign:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Campaign not found",
        )

    ads_result = await db.execute(
        select(Ad).where(Ad.campaign_id == campaign_id)
    )
    ads = ads_result.scalars().all()

    total_impressions = sum(a.impressions_count or 0 for a in ads)
    total_clicks = sum(a.clicks_count or 0 for a in ads)
    total_cost = sum(a.cost_cents or 0 for a in ads)
    total_conversions = sum(a.conversions_count or 0 for a in ads)

    ctr = (total_clicks / total_impressions * 100) if total_impressions > 0 else 0
    cpc = (total_cost / total_clicks) if total_clicks > 0 else 0
    cpa = (total_cost / total_conversions) if total_conversions > 0 else 0
    conversion_rate = (total_conversions / total_clicks * 100) if total_clicks > 0 else 0

    return CampaignPerformance(
        campaign_id=campaign_id,
        impressions=total_impressions,
        clicks=total_clicks,
        cost_cents=total_cost,
        conversions=total_conversions,
        ctr=round(ctr, 4),
        cpc_cents=round(cpc, 2),
        conversion_rate=round(conversion_rate, 4),
        cpa_cents=round(cpa, 2) if cpa else None,
    )
