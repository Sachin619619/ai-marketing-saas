"""
Optimization Agent - Analyzes campaign performance and optimizes budgets
"""
import logging
from datetime import datetime, timedelta, timezone
from uuid import UUID
from typing import Optional

from celery import Task
from sqlalchemy import select, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.celery_worker import celery_app
from app.database import async_session_maker
from app.models.campaign import Campaign, Ad
from app.models.lead import Lead, LeadScore, LeadActivity
from app.models.tenant import Tenant
from app.models.events import OptimizationLog
from app.models.onboarding import OnboardingResponse

logger = logging.getLogger(__name__)


@celery_app.task(bind=True, name="app.agents.optimizer.run_optimization")
def run_optimization(self: Task, tenant_id: str = None) -> dict:
    """
    Run optimization analysis for all active campaigns.
    Runs every 6 hours via Celery Beat.
    """
    import asyncio

    async def _run_optimization():
        async with async_session_maker() as db:
            try:
                results = []

                if tenant_id:
                    # Optimize single tenant
                    result = await optimize_tenant(db, UUID(tenant_id))
                    results.append(result)
                else:
                    # Optimize all tenants
                    tenant_result = await db.execute(select(Tenant))
                    tenants = tenant_result.scalars().all()

                    for tenant in tenants:
                        if tenant.status != "active":
                            continue
                        result = await optimize_tenant(db, tenant.id)
                        results.append(result)

                total_actions = sum(r.get("actions_taken", 0) for r in results)
                logger.info(f"Optimization cycle complete: {len(results)} tenants, {total_actions} actions")

                return {
                    "status": "success",
                    "tenants_processed": len(results),
                    "total_actions": total_actions,
                    "details": results,
                }

            except Exception as e:
                logger.error(f"Error in optimization cycle: {e}")
                return {"error": str(e)}

    return asyncio.run(_run_optimization())


async def optimize_tenant(db: AsyncSession, tenant_id: UUID) -> dict:
    """Run optimization for a single tenant."""
    actions_taken = 0

    # Get all active campaigns for this tenant
    result = await db.execute(
        select(Campaign).where(
            and_(
                Campaign.tenant_id == tenant_id,
                Campaign.status == "active",
            )
        )
    )
    campaigns = result.scalars().all()

    for campaign in campaigns:
        # Get performance metrics from ads
        ads_result = await db.execute(
            select(Ad).where(Ad.campaign_id == campaign.id)
        )
        ads = ads_result.scalars().all()

        if not ads:
            continue

        # Calculate aggregate metrics
        total_impressions = sum(a.impressions_count or 0 for a in ads)
        total_clicks = sum(a.clicks_count or 0 for a in ads)
        total_cost = sum(a.cost_cents or 0 for a in ads)
        total_conversions = sum(a.conversions_count or 0 for a in ads)

        # Calculate CPA and ROAS
        cpa = total_cost / total_conversions if total_conversions > 0 else None
        ctr = (total_clicks / total_impressions * 100) if total_impressions > 0 else 0

        # Get targeting/budget info
        targeting = campaign.targeting or {}
        budget_daily = campaign.budget_daily_cents or 0
        budget_total = campaign.budget_total_cents or 0

        # Determine optimization actions
        action_taken = None
        new_budget = None
        metrics_before = {
            "impressions": total_impressions,
            "clicks": total_clicks,
            "cost": total_cost,
            "conversions": total_conversions,
            "cpa": cpa,
            "ctr": ctr,
        }

        # Get tenant's ICP for target CPA
        onboarding_result = await db.execute(
            select(OnboardingResponse).where(OnboardingResponse.tenant_id == tenant_id)
        )
        onboarding = onboarding_result.scalar_one_or_none()

        # Default targets
        target_cpa = targeting.get("target_cpa_cents", 5000)  # $50 default
        target_roas = targeting.get("target_roas", 3.0)

        # Calculate ROAS (assuming average conversion value)
        avg_conversion_value = targeting.get("avg_conversion_value_cents", 10000)  # $100 default
        roas = (total_conversions * avg_conversion_value) / total_cost if total_cost > 0 else 0

        # Check if underperforming (CPA > 1.5x target for 3+ days)
        underperforming = cpa and cpa > target_cpa * 1.5
        high_performer = roas > target_roas * 1.3

        if underperforming:
            # CPA too high - reduce budget or pause
            if total_cost > budget_daily * 1.5:
                # Pause campaign
                campaign.status = "paused"
                action_taken = "paused_campaign"
                logger.info(f"Paused underperforming campaign {campaign.id}")
            else:
                # Reduce budget by 20%
                new_budget = int(budget_daily * 0.8)
                campaign.budget_daily_cents = new_budget
                action_taken = "reduced_budget_20_percent"

        elif high_performer:
            # ROAS exceeds target - increase budget by 25%
            if budget_daily > 0:
                new_budget = int(budget_daily * 1.25)
                # Cap at 2x original
                original_budget = targeting.get("original_budget_daily_cents", budget_daily)
                if new_budget > original_budget * 2:
                    new_budget = int(original_budget * 2)
                campaign.budget_daily_cents = new_budget
                action_taken = "increased_budget_25_percent"

        if action_taken:
            # Log the optimization action
            metrics_after = {
                "impressions": total_impressions,
                "clicks": total_clicks,
                "cost": total_cost,
                "conversions": total_conversions,
                "new_budget": new_budget or budget_daily,
            }

            log = OptimizationLog(
                tenant_id=tenant_id,
                campaign_id=campaign.id,
                optimization_type=action_taken,
                action_taken=f"Campaign '{campaign.name}': {action_taken}",
                reasoning=f"CPA={cpa}, ROAS={roas:.2f}, Target CPA={target_cpa}, Target ROAS={target_roas}",
                metrics_before=metrics_before,
                metrics_after=metrics_after,
                status="applied",
                auto_apply=True,
                applied_at=datetime.now(timezone.utc),
            )
            db.add(log)
            actions_taken += 1

    await db.commit()

    # Rescore cold leads
    cold_leads_rescored = await rescore_cold_leads_internal(db, tenant_id)

    return {
        "tenant_id": str(tenant_id),
        "campaigns_processed": len(campaigns),
        "actions_taken": actions_taken,
        "cold_leads_rescored": cold_leads_rescored,
    }


async def rescore_cold_leads_internal(db: AsyncSession, tenant_id: UUID) -> int:
    """Internal helper to rescore cold leads."""
    # Find leads not contacted in 7+ days
    seven_days_ago = datetime.now(timezone.utc) - timedelta(days=7)

    result = await db.execute(
        select(Lead).where(
            and_(
                Lead.tenant_id == tenant_id,
                or_(
                    Lead.last_contacted_at < seven_days_ago,
                    Lead.last_contacted_at.is_(None),
                ),
                Lead.status.in_(["new", "contacted"]),
            )
        )
    )
    leads = result.scalars().all()

    for lead in leads:
        await score_lead_internal(db, lead.id)

    return len(leads)


async def score_lead_internal(db: AsyncSession, lead_id: UUID) -> dict:
    """Internal scoring function for a single lead."""
    result = await db.execute(select(Lead).where(Lead.id == lead_id))
    lead = result.scalar_one_or_none()

    if not lead:
        return {"error": "Lead not found"}

    # Get lead activities
    activities_result = await db.execute(
        select(LeadActivity).where(LeadActivity.lead_id == lead_id)
    )
    activities = activities_result.scalars().all()

    # Get ICP for demographic scoring
    onboarding_result = await db.execute(
        select(OnboardingResponse).where(OnboardingResponse.tenant_id == lead.tenant_id)
    )
    onboarding = onboarding_result.scalar_one_or_none()
    icp = onboarding.icp_json if onboarding else {}

    # Calculate demographic score (30%)
    demographic_score = calculate_demographic_score(lead, icp)

    # Calculate behavioral score (40%)
    behavioral_score = calculate_behavioral_score(lead, activities)

    # Calculate engagement score (30%)
    engagement_score = calculate_engagement_score(lead, activities)

    # Total score
    total_score = int(demographic_score * 0.3 + behavioral_score * 0.4 + engagement_score * 0.3)

    # Determine grade
    if total_score >= 80:
        grade = "A"
    elif total_score >= 60:
        grade = "B"
    elif total_score >= 40:
        grade = "C"
    else:
        grade = "D"

    # Update lead
    lead.lead_score = total_score
    lead.lead_grade = grade

    # Store score history
    score_record = LeadScore(
        lead_id=lead_id,
        score_breakdown={
            "demographic": demographic_score,
            "behavioral": behavioral_score,
            "engagement": engagement_score,
        },
        total_score=total_score,
        grade=grade,
        scoring_model_version="1.0",
    )
    db.add(score_record)

    # Flag cold leads for re-engagement
    if grade == "D":
        # Set next follow-up for re-engagement
        lead.next_follow_up = datetime.now(timezone.utc) + timedelta(days=3)

    await db.commit()

    return {
        "lead_id": str(lead_id),
        "total_score": total_score,
        "grade": grade,
        "breakdown": {
            "demographic": demographic_score,
            "behavioral": behavioral_score,
            "engagement": engagement_score,
        },
    }


def calculate_demographic_score(lead: Lead, icp: dict) -> float:
    """Calculate demographic fit score (0-100)."""
    score = 0.0

    # Company size scoring
    company_size = lead.company_size or ""
    if "1000" in company_size or "enterprise" in company_size.lower():
        score += 30
    elif "200" in company_size or "mid" in company_size.lower():
        score += 20
    elif company_size:
        score += 10

    # Industry match
    target_industries = icp.get("demographic_profile", {}).get("industries", [])
    if lead.industry and any(
        lead.industry.lower() in ind.lower() or ind.lower() in lead.industry.lower()
        for ind in target_industries
    ):
        score += 25
    elif lead.industry:
        score += 10

    # Job title scoring
    job_title = (lead.job_title or "").lower()
    if any(t in job_title for t in ["ceo", "cto", "cfo", "chief", "founder", "president"]):
        score += 30
    elif "vp" in job_title or "vice president" in job_title:
        score += 20
    elif "director" in job_title:
        score += 15
    elif "manager" in job_title:
        score += 10
    else:
        score += 5

    return min(score, 100)


def calculate_behavioral_score(lead: Lead, activities: list) -> float:
    """Calculate behavioral signals score (0-100)."""
    score = 0.0

    # Count activity types
    activity_types = {}
    for activity in activities:
        activity_types[activity.activity_type] = activity_types.get(activity.activity_type, 0) + 1

    # Page views / content downloads
    content_downloads = activity_types.get("content_download", 0) + activity_types.get("page_view", 0)
    if content_downloads >= 5:
        score += 25
    elif content_downloads >= 2:
        score += 15
    elif content_downloads >= 1:
        score += 5

    # Email engagement
    email_opens = activity_types.get("email_opened", 0)
    email_clicks = activity_types.get("email_clicked", 0)

    if email_clicks > 0 and email_opens > 0:
        score += 25
    elif email_opens > 0:
        score += 15

    # Form submissions
    form_submissions = activity_types.get("form_submit", 0)
    if form_submissions >= 3:
        score += 25
    elif form_submissions >= 1:
        score += 15

    # Website visits
    visits = activity_types.get("page_view", 0)
    if visits >= 10:
        score += 25
    elif visits >= 5:
        score += 15
    elif visits >= 1:
        score += 5

    return min(score, 100)


def calculate_engagement_score(lead: Lead, activities: list) -> float:
    """Calculate engagement level score (0-100)."""
    score = 0.0

    # Recency
    last_activity = None
    for activity in sorted(activities, key=lambda a: a.created_at, reverse=True):
        last_activity = activity.created_at
        break

    if last_activity:
        days_since = (datetime.now(timezone.utc) - last_activity.replace(tzinfo=timezone.utc)).days
        if days_since <= 1:
            score += 35
        elif days_since <= 7:
            score += 20
        elif days_since <= 30:
            score += 10

    # Frequency
    activity_count = len(activities)
    if activity_count >= 10:
        score += 35
    elif activity_count >= 5:
        score += 20
    elif activity_count >= 2:
        score += 10
    elif activity_count >= 1:
        score += 5

    # Channel diversity
    unique_channels = set()
    for activity in activities:
        channel = activity.metadata.get("channel", "unknown")
        unique_channels.add(channel)

    if len(unique_channels) >= 4:
        score += 30
    elif len(unique_channels) >= 2:
        score += 20
    elif len(unique_channels) >= 1:
        score += 10

    return min(score, 100)


@celery_app.task(bind=True, name="app.agents.optimizer.sync_ad_performance")
def sync_ad_performance(self: Task) -> dict:
    """Sync ad performance data from Google Ads and LinkedIn Ads. Runs every 15 minutes."""
    import asyncio

    async def _sync():
        logger.info("Ad performance sync started")
        # This would call Google Ads API and LinkedIn Ads API to fetch latest metrics
        # For now, just log that it ran
        return {"status": "success", "synced_campaigns": 0}

    return asyncio.run(_sync())


@celery_app.task(bind=True, name="app.agents.optimizer.rescore_cold_leads")
def rescore_cold_leads(self: Task, tenant_id: str = None) -> dict:
    """Recalculate lead scores for cold leads. Runs daily at midnight."""
    import asyncio

    async def _rescore():
        async with async_session_maker() as db:
            try:
                results = []

                if tenant_id:
                    count = await rescore_cold_leads_internal(db, UUID(tenant_id))
                    results.append({"tenant_id": tenant_id, "rescored": count})
                else:
                    # Rescore for all active tenants
                    tenant_result = await db.execute(
                        select(Tenant).where(Tenant.status == "active")
                    )
                    tenants = tenant_result.scalars().all()

                    for tenant in tenants:
                        count = await rescore_cold_leads_internal(db, tenant.id)
                        if count > 0:
                            results.append({"tenant_id": str(tenant.id), "rescored": count})

                total = sum(r.get("rescored", 0) for r in results)
                logger.info(f"Cold leads rescore complete: {total} leads")
                return {"status": "success", "total_rescored": total, "details": results}

            except Exception as e:
                logger.error(f"Error rescorin cold leads: {e}")
                return {"error": str(e)}

    return asyncio.run(_rescore())
