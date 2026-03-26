"""
Strategy Generator Agent - Generates ICP and Marketing Strategy using AI
"""
import json
import logging
from datetime import datetime, timezone
from uuid import UUID
from typing import Optional

from celery import Task
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.celery_worker import celery_app
from app.database import async_session_maker
from app.models.onboarding import OnboardingResponse
from app.models.strategy import Strategy, FunnelStep, ChannelAllocation
from app.models.tenant import Tenant
from app.integrations.openai_client import openai_client

logger = logging.getLogger(__name__)


ICP_GENERATION_PROMPT = """You are a marketing strategist AI. Based on the following business information, generate a detailed Ideal Customer Profile (ICP).

Business: {business_description}
Industry: {industry}
Target Audience: {target_audience_description}
Audience Age: {audience_age_range}
Audience Locations: {audience_locations}
Audience Interests: {audience_interests}
Pain Points: {pain_points}
Competitors: {competitors}

Output a JSON object with:
- demographic_profile: {{age_range, income_range, job_titles[], industries[], company_sizes[], locations[]}}
- psychographic_profile: {{values[], interests[], lifestyle[], personality_traits[]}}
- behavioral_patterns: {{preferred_channels[], content_types[], purchase_behaviors[], decision_making_process}}
- pain_points: array of top 5 pain points with severity scores
- goals: array of top 5 goals
- objections: array of common objections
- buying_triggers: array of triggers that cause purchase decisions
- media_consumption: {{social_platforms[], blogs[], newsletters[], podcasts[]}}
"""


STRATEGY_GENERATION_PROMPT = """You are a senior marketing strategist AI. Generate a comprehensive marketing strategy based on the following ICP and business context.

ICP: {icp_json}
Monthly Budget: ${budget}
Primary Goals: {primary_goals}
Secondary Goals: {secondary_goals}
Preferred Channels: {preferred_channels}
Current Channels: {current_channels}

Output a JSON object with:
- strategy_summary: "2-3 sentence executive summary"
- funnel_plan: [
  {{
    stage: "awareness|consideration|conversion|retention",
    name: "Stage name",
    description: "...",
    target_actions: [...],
    recommended_channels: [...],
    kpis: {{metric: target_value}}
  }}
]
- channel_allocations: [
  {{
    channel: "channel_name",
    budget_percentage: number,
    expected_outcomes: {{...}},
    priority: 1-5,
    notes: "..."
  }}
]
- timeline_weeks: number
- recommended_tools: [{{name, purpose, estimated_cost}}]
- kpis: {{overall_roas_target, cpl_target, cac_target}}
"""


async def get_onboarding_data(db: AsyncSession, tenant_id: UUID) -> Optional[OnboardingResponse]:
    """Fetch onboarding data for a tenant."""
    result = await db.execute(
        select(OnboardingResponse).where(OnboardingResponse.tenant_id == tenant_id)
    )
    return result.scalar_one_or_none()


async def store_icp(db: AsyncSession, tenant_id: UUID, icp_json: dict) -> None:
    """Store ICP in onboarding response."""
    result = await db.execute(
        select(OnboardingResponse).where(OnboardingResponse.tenant_id == tenant_id)
    )
    onboarding = result.scalar_one_or_none()
    if onboarding:
        onboarding.icp_json = icp_json
        await db.commit()


async def store_strategy(
    db: AsyncSession,
    tenant_id: UUID,
    strategy_data: dict,
    icp_json: dict,
) -> Strategy:
    """Store generated strategy in database."""
    # Create main strategy
    strategy = Strategy(
        tenant_id=tenant_id,
        name=strategy_data.get("name", "Marketing Strategy"),
        summary=strategy_data.get("strategy_summary", ""),
        icp_json=icp_json,
        funnel_plan=strategy_data.get("funnel_plan", []),
        channel_allocations=strategy_data.get("channel_allocations", []),
        recommended_tools=strategy_data.get("recommended_tools", []),
        timeline_weeks=strategy_data.get("timeline_weeks", 12),
        kpis=strategy_data.get("kpis", {}),
        status="draft",
        generated_by="ai",
        version=1,
    )
    db.add(strategy)
    await db.flush()

    # Store funnel steps
    for i, step in enumerate(strategy_data.get("funnel_plan", []), start=1):
        funnel_step = FunnelStep(
            strategy_id=strategy.id,
            step_order=i,
            name=step.get("name", f"Step {i}"),
            stage=step.get("stage", "awareness"),
            description=step.get("description", ""),
            target_actions=step.get("target_actions", []),
            recommended_channels=step.get("recommended_channels", []),
            kpis=step.get("kpis", {}),
        )
        db.add(funnel_step)

    # Store channel allocations
    for alloc in strategy_data.get("channel_allocations", []):
        channel_alloc = ChannelAllocation(
            strategy_id=strategy.id,
            channel=alloc.get("channel", ""),
            budget_percentage=alloc.get("budget_percentage", 0),
            expected_outcomes=alloc.get("expected_outcomes", {}),
            priority=alloc.get("priority", 1),
            notes=alloc.get("notes", ""),
        )
        db.add(channel_alloc)

    await db.commit()
    await db.refresh(strategy)
    return strategy


@celery_app.task(bind=True, name="app.agents.strategy_generator.generate_icp")
def generate_icp(self: Task, tenant_id: str) -> dict:
    """
    Generate Ideal Customer Profile using AI.
    Celery task for async ICP generation.
    """
    import asyncio

    async def _generate_icp():
        async with async_session_maker() as db:
            try:
                tid = UUID(tenant_id)
                onboarding = await get_onboarding_data(db, tid)

                if not onboarding:
                    return {"error": "Onboarding data not found"}

                # Build prompt with onboarding data
                prompt_vars = {
                    "business_description": onboarding.business_description or "",
                    "industry": onboarding.industry or "",
                    "target_audience_description": onboarding.target_audience_description or "",
                    "audience_age_range": onboarding.audience_age_range or "",
                    "audience_locations": ", ".join(onboarding.audience_locations or ["Not specified"]),
                    "audience_interests": ", ".join(onboarding.audience_interests or ["Not specified"]),
                    "pain_points": ", ".join(onboarding.pain_points or ["Not specified"]),
                    "competitors": ", ".join(onboarding.competitors or ["Not specified"]),
                }

                prompt = ICP_GENERATION_PROMPT.format(**prompt_vars)

                # Call OpenAI
                icp_json = await openai_client.generate_json(
                    prompt=prompt,
                    response_model=dict,
                    model="gpt-4o",
                )

                # Store ICP
                await store_icp(db, tid, icp_json)

                logger.info(f"ICP generated for tenant {tenant_id}")
                return {"status": "success", "icp": icp_json}

            except Exception as e:
                logger.error(f"Error generating ICP for tenant {tenant_id}: {e}")
                return {"error": str(e)}

    return asyncio.run(_generate_icp())


@celery_app.task(bind=True, name="app.agents.strategy_generator.generate_strategy")
def generate_strategy(self: Task, tenant_id: str) -> dict:
    """
    Generate complete marketing strategy using AI.
    Celery task for async strategy generation.
    """
    import asyncio

    async def _generate_strategy():
        async with async_session_maker() as db:
            try:
                tid = UUID(tenant_id)
                onboarding = await get_onboarding_data(db, tid)

                if not onboarding:
                    return {"error": "Onboarding data not found"}

                icp = onboarding.icp_json
                if not icp:
                    # Generate ICP first if not available
                    icp_result = await _generate_icp_internal(db, tid, onboarding)
                    if "error" in icp_result:
                        return icp_result
                    icp = icp_result.get("icp", {})

                # Calculate budget
                budget_dollars = (onboarding.monthly_marketing_budget_cents or 50000) / 100

                # Build prompt
                prompt_vars = {
                    "icp_json": json.dumps(icp),
                    "budget": budget_dollars,
                    "primary_goals": ", ".join(onboarding.primary_goals or ["Brand awareness"]),
                    "secondary_goals": ", ".join(onboarding.secondary_goals or ["Lead generation"]),
                    "preferred_channels": ", ".join(onboarding.preferred_channels or ["Content, Email"]),
                    "current_channels": ", ".join(onboarding.current_marketing_channels or ["None"]),
                }

                prompt = STRATEGY_GENERATION_PROMPT.format(**prompt_vars)

                # Call OpenAI
                strategy_data = await openai_client.generate_json(
                    prompt=prompt,
                    response_model=dict,
                    model="gpt-4o",
                )

                # Add name if not present
                if "name" not in strategy_data:
                    strategy_data["name"] = f"Marketing Strategy - {onboarding.business_name or 'Business'}"

                # Store strategy
                strategy = await store_strategy(db, tid, strategy_data, icp)

                logger.info(f"Strategy generated for tenant {tenant_id}")
                return {"status": "success", "strategy_id": str(strategy.id)}

            except Exception as e:
                logger.error(f"Error generating strategy for tenant {tenant_id}: {e}")
                return {"error": str(e)}

    return asyncio.run(_generate_strategy())


async def _generate_icp_internal(db: AsyncSession, tenant_id: UUID, onboarding: OnboardingResponse) -> dict:
    """Internal helper to generate ICP."""
    prompt_vars = {
        "business_description": onboarding.business_description or "",
        "industry": onboarding.industry or "",
        "target_audience_description": onboarding.target_audience_description or "",
        "audience_age_range": onboarding.audience_age_range or "",
        "audience_locations": ", ".join(onboarding.audience_locations or ["Not specified"]),
        "audience_interests": ", ".join(onboarding.audience_interests or ["Not specified"]),
        "pain_points": ", ".join(onboarding.pain_points or ["Not specified"]),
        "competitors": ", ".join(onboarding.competitors or ["Not specified"]),
    }
    prompt = ICP_GENERATION_PROMPT.format(**prompt_vars)
    icp_json = await openai_client.generate_json(prompt=prompt, response_model=dict)
    await store_icp(db, tenant_id, icp_json)
    return {"status": "success", "icp": icp_json}


@celery_app.task(bind=True, name="app.agents.strategy_generator.regenerate_strategy")
def regenerate_strategy(self: Task, strategy_id: str) -> dict:
    """Regenerate an existing strategy."""
    import asyncio

    async def _regenerate():
        async with async_session_maker() as db:
            try:
                sid = UUID(strategy_id)
                result = await db.execute(select(Strategy).where(Strategy.id == sid))
                strategy = result.scalar_one_or_none()

                if not strategy:
                    return {"error": "Strategy not found"}

                # Increment version
                strategy.version += 1
                await db.commit()

                # Re-run generation with same tenant
                return await _generate_strategy()

            except Exception as e:
                logger.error(f"Error regenerating strategy {strategy_id}: {e}")
                return {"error": str(e)}

    async def _generate_strategy():
        tid = strategy.tenant_id
        onboarding = await get_onboarding_data(db, tid)
        if not onboarding:
            return {"error": "Onboarding data not found"}

        icp = onboarding.icp_json
        if not icp:
            return {"error": "ICP not generated. Please generate ICP first."}

        budget_dollars = (onboarding.monthly_marketing_budget_cents or 50000) / 100
        prompt_vars = {
            "icp_json": json.dumps(icp),
            "budget": budget_dollars,
            "primary_goals": ", ".join(onboarding.primary_goals or ["Brand awareness"]),
            "secondary_goals": ", ".join(onboarding.secondary_goals or ["Lead generation"]),
            "preferred_channels": ", ".join(onboarding.preferred_channels or ["Content, Email"]),
            "current_channels": ", ".join(onboarding.current_marketing_channels or ["None"]),
        }
        prompt = STRATEGY_GENERATION_PROMPT.format(**prompt_vars)
        strategy_data = await openai_client.generate_json(prompt=prompt, response_model=dict)

        if "name" not in strategy_data:
            strategy_data["name"] = f"Marketing Strategy v{strategy.version} - {onboarding.business_name or 'Business'}"

        new_strategy = await store_strategy(db, tid, strategy_data, icp)
        logger.info(f"Strategy regenerated for tenant {tid}, new version {new_strategy.version}")
        return {"status": "success", "strategy_id": str(new_strategy.id), "version": new_strategy.version}

    return asyncio.run(_regenerate())
