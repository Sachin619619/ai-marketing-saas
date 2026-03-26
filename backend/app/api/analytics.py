"""
Analytics API Routes
"""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from typing import Optional
from uuid import UUID
from datetime import datetime, timedelta, timezone

from app.database import get_db
from app.deps import get_current_user, get_current_tenant
from app.models.user import User
from app.models.tenant import Tenant
from app.models.lead import Lead, LeadActivity
from app.models.campaign import Campaign, Ad
from app.models.content import Content
from app.schemas.analytics import (
    AnalyticsOverview,
    ChannelPerformance,
    ChannelMetrics,
    LeadFunnel,
    LeadFunnelMetrics,
    CampaignPerformanceAnalytics,
    CampaignPerformanceItem,
    DateRangeFilter,
)

router = APIRouter(prefix="/api/v1/analytics", tags=["analytics"])


def get_date_range(preset: Optional[str], start_date, end_date):
    """Calculate date range from preset or explicit dates."""
    now = datetime.now(timezone.utc)

    if preset == "7d":
        return now - timedelta(days=7), now
    elif preset == "30d":
        return now - timedelta(days=30), now
    elif preset == "90d":
        return now - timedelta(days=90), now
    elif start_date and end_date:
        return start_date, end_date
    else:
        return now - timedelta(days=30), now


@router.get("/overview", response_model=AnalyticsOverview)
async def get_analytics_overview(
    preset: Optional[str] = "30d",
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Get dashboard overview metrics."""
    now = datetime.now(timezone.utc)

    # Count leads
    total_leads_result = await db.execute(
        select(func.count(Lead.id)).where(Lead.tenant_id == tenant.id)
    )
    total_leads = total_leads_result.scalar() or 0

    # New leads this month
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    new_leads_result = await db.execute(
        select(func.count(Lead.id)).where(
            and_(
                Lead.tenant_id == tenant.id,
                Lead.created_at >= month_start,
            )
        )
    )
    new_leads_this_month = new_leads_result.scalar() or 0

    # Count campaigns
    campaigns_result = await db.execute(
        select(func.count(Campaign.id)).where(Campaign.tenant_id == tenant.id)
    )
    total_campaigns = campaigns_result.scalar() or 0

    active_campaigns_result = await db.execute(
        select(func.count(Campaign.id)).where(
            and_(
                Campaign.tenant_id == tenant.id,
                Campaign.status == "active",
            )
        )
    )
    active_campaigns = active_campaigns_result.scalar() or 0

    # Count content
    content_result = await db.execute(
        select(func.count(Content.id)).where(Content.tenant_id == tenant.id)
    )
    total_content = content_result.scalar() or 0

    # Average lead score
    score_result = await db.execute(
        select(func.avg(Lead.lead_score)).where(Lead.tenant_id == tenant.id)
    )
    avg_score = score_result.scalar() or 0

    # Get conversion rate from leads
    converted_result = await db.execute(
        select(func.count(Lead.id)).where(
            and_(
                Lead.tenant_id == tenant.id,
                Lead.status == "converted",
            )
        )
    )
    converted = converted_result.scalar() or 0
    conversion_rate = (converted / total_leads * 100) if total_leads > 0 else 0

    return AnalyticsOverview(
        total_leads=total_leads,
        new_leads_this_month=new_leads_this_month,
        total_campaigns=total_campaigns,
        active_campaigns=active_campaigns,
        total_content_pieces=total_content,
        total_revenue_attributed_cents=0,
        average_lead_score=round(float(avg_score), 1),
        conversion_rate=round(conversion_rate, 2),
    )


@router.get("/channels", response_model=ChannelPerformance)
async def get_channel_performance(
    preset: Optional[str] = "30d",
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Get channel performance breakdown."""
    start_date, end_date = get_date_range(preset, None, None)

    # Get campaigns by type
    campaigns_result = await db.execute(
        select(Campaign).where(Campaign.tenant_id == tenant.id)
    )
    campaigns = campaigns_result.scalars().all()

    channels = []
    for campaign in campaigns:
        ads_result = await db.execute(
            select(Ad).where(Ad.campaign_id == campaign.id)
        )
        ads = ads_result.scalars().all()

        impressions = sum(a.impressions_count or 0 for a in ads)
        clicks = sum(a.clicks_count or 0 for a in ads)
        cost = sum(a.cost_cents or 0 for a in ads)
        conversions = sum(a.conversions_count or 0 for a in ads)

        ctr = (clicks / impressions * 100) if impressions > 0 else 0
        cpc = (cost / clicks) if clicks > 0 else 0
        cpa = (cost / conversions) if conversions > 0 else 0

        channels.append(ChannelMetrics(
            channel=campaign.campaign_type,
            impressions=impressions,
            clicks=clicks,
            cost_cents=cost,
            conversions=conversions,
            ctr=round(ctr, 2),
            cpc_cents=round(cpc, 2),
            cpa_cents=round(cpa, 2) if cpa else 0,
            roas=0.0,
        ))

    return ChannelPerformance(
        channels=channels,
        date_range_start=start_date,
        date_range_end=end_date,
    )


@router.get("/leads", response_model=LeadFunnel)
async def get_lead_funnel(
    preset: Optional[str] = "30d",
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Get lead funnel metrics."""
    start_date, end_date = get_date_range(preset, None, None)

    # Count leads by lifecycle stage
    stages = ["subscriber", "lead", "mql", "sql", "opportunity", "customer"]
    funnel = []
    total = 0

    for stage in stages:
        count_result = await db.execute(
            select(func.count(Lead.id)).where(
                and_(
                    Lead.tenant_id == tenant.id,
                    Lead.lifecycle_stage == stage,
                )
            )
        )
        count = count_result.scalar() or 0
        total += count
        funnel.append(LeadFunnelMetrics(stage=stage, count=count))

    return LeadFunnel(
        funnel=funnel,
        total_leads=total,
        date_range_start=start_date,
        date_range_end=end_date,
    )


@router.get("/campaigns", response_model=CampaignPerformanceAnalytics)
async def get_campaign_performance(
    preset: Optional[str] = "30d",
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Get campaign performance analytics."""
    start_date, end_date = get_date_range(preset, None, None)

    campaigns_result = await db.execute(
        select(Campaign).where(Campaign.tenant_id == tenant.id)
    )
    campaigns = campaigns_result.scalars().all()

    campaign_items = []
    total_impressions = 0
    total_clicks = 0
    total_cost = 0
    total_conversions = 0

    for campaign in campaigns:
        ads_result = await db.execute(
            select(Ad).where(Ad.campaign_id == campaign.id)
        )
        ads = ads_result.scalars().all()

        impressions = sum(a.impressions_count or 0 for a in ads)
        clicks = sum(a.clicks_count or 0 for a in ads)
        cost = sum(a.cost_cents or 0 for a in ads)
        conversions = sum(a.conversions_count or 0 for a in ads)

        total_impressions += impressions
        total_clicks += clicks
        total_cost += cost
        total_conversions += conversions

        ctr = (clicks / impressions * 100) if impressions > 0 else 0
        cpc = (cost / clicks) if clicks > 0 else 0
        cpa = (cost / conversions) if conversions > 0 else 0
        avg_conv_value = 10000  # $100 default
        roas = (conversions * avg_conv_value) / cost if cost > 0 else 0

        campaign_items.append(CampaignPerformanceItem(
            campaign_id=campaign.id,
            campaign_name=campaign.name,
            campaign_type=campaign.campaign_type,
            status=campaign.status,
            impressions=impressions,
            clicks=clicks,
            cost_cents=cost,
            conversions=conversions,
            ctr=round(ctr, 4),
            cpc_cents=round(cpc, 2),
            cpa_cents=round(cpa, 2) if cpa else 0,
            roas=round(roas, 2),
        ))

    avg_ctr = (total_clicks / total_impressions * 100) if total_impressions > 0 else 0
    avg_roas = (total_conversions * 10000) / total_cost if total_cost > 0 else 0

    return CampaignPerformanceAnalytics(
        campaigns=campaign_items,
        total_impressions=total_impressions,
        total_clicks=total_clicks,
        total_cost_cents=total_cost,
        total_conversions=total_conversions,
        average_ctr=round(avg_ctr, 4),
        average_roas=round(avg_roas, 2),
        date_range_start=start_date,
        date_range_end=end_date,
    )
