"""
Content Generator Agent - Generates blog posts, LinkedIn posts, ad copies using AI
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
from app.models.content import Content
from app.models.strategy import Strategy
from app.models.onboarding import OnboardingResponse
from app.models.campaign import Ad
from app.integrations.openai_client import openai_client

logger = logging.getLogger(__name__)


BLOG_POST_PROMPT = """You are an expert content writer and SEO specialist. Write a high-quality, SEO-optimized blog post.

Topic: {topic}
Target Keywords: {keywords}
Tone: {tone}
Approximate Length: {length}

Requirements:
1. Include the primary keyword naturally in the title, first 100 words, headings, and conclusion
2. Use clear H1, H2, H3 headings to structure the content
3. Write engaging, valuable content that addresses reader pain points
4. Include a compelling meta description (under 160 characters)
5. Add a clear call-to-action at the end
6. Target around {word_count} words
7. Include secondary keywords naturally where relevant

Output a JSON object with:
- title: "SEO-optimized blog post title"
- meta_description: "Compelling meta description under 160 chars"
- body: "Full blog post HTML/text content with headings"
- suggested_internal_links: [suggested anchor texts for internal links]
- suggested_external_links: [suggested external resource URLs]
- word_count: estimated word count
- reading_time_minutes: estimated reading time
- primary_keyword: the main target keyword
- secondary_keywords: [list of secondary keywords used]
"""


LINKEDIN_POST_PROMPT = """You are a LinkedIn content expert. Write an engaging, professional LinkedIn post.

Topic: {topic}
Tone: {tone}

Requirements:
1. Start with a compelling hook (first 2-3 lines must stop the scroll)
2. Use short paragraphs and line breaks for readability
3. Include 3-5 relevant hashtags at the end
4. Add a clear call-to-action or question to drive engagement
5. Keep it authentic and professional
6. Maximum 3000 characters (LinkedIn limit)

Output a JSON object with:
- body: "Full LinkedIn post text with line breaks preserved"
- hashtags: ["#Keyword1", "#Keyword2", "#Keyword3", "#Keyword4", "#Keyword5"]
- hook: "The opening hook/line"
- call_to_action: "The CTA at the end"
"""


AD_COPY_PROMPT = """You are a performance marketing expert. Generate {variations} ad copy variations for a {ad_type} ad campaign.

Product/Service: {product_service}
Target Audience: {target_audience}
Ad Type: {ad_type}

Requirements for Google Search Ads:
- Headline 1: max 30 characters (include primary keyword)
- Headline 2: max 30 characters (include benefit/USP)
- Headline 3: max 30 characters (include CTA or brand)
- Description: max 90 characters (expand on value prop)

Requirements for LinkedIn Sponsored Content:
- Headline: max 70 characters
- Description: max 200 characters
- Include professional tone and B2B focus

Requirements for Facebook Ads:
- Primary Text: max 125 characters
- Headline: max 40 characters
- Description: max 20 characters

Generate {variations} distinct variations per ad type, each with different angles (e.g., pain-point, benefit-led, social-proof, urgency).

Output a JSON object with:
- variations: [
    {{
      "headline_1": "...",
      "headline_2": "...",
      "headline_3": "...",
      "description": "...",
      "angle": "pain-point|benefit|social-proof|urgency"
    }}
  ]
"""


async def get_tenant_onboarding(db: AsyncSession, tenant_id: UUID) -> Optional[OnboardingResponse]:
    """Fetch onboarding data for a tenant."""
    result = await db.execute(
        select(OnboardingResponse).where(OnboardingResponse.tenant_id == tenant_id)
    )
    return result.scalar_one_or_none()


async def get_strategy(db: AsyncSession, strategy_id: UUID) -> Optional[Strategy]:
    """Fetch strategy by ID."""
    result = await db.execute(select(Strategy).where(Strategy.id == strategy_id))
    return result.scalar_one_or_none()


async def store_content(
    db: AsyncSession,
    tenant_id: UUID,
    content_type: str,
    title: str,
    body: str,
    meta_description: Optional[str] = None,
    target_keyword: Optional[str] = None,
    target_channel: Optional[str] = None,
    status: str = "draft",
    metadata: dict = None,
) -> Content:
    """Store generated content in database."""
    content = Content(
        tenant_id=tenant_id,
        content_type=content_type,
        title=title,
        body=body,
        meta_description=meta_description,
        target_keyword=target_keyword,
        target_channel=target_channel,
        status=status,
        metadata=metadata or {},
    )
    db.add(content)
    await db.commit()
    await db.refresh(content)
    return content


async def store_ad(
    db: AsyncSession,
    campaign_id: UUID,
    ad_type: str,
    headline: str,
    description: str,
    final_url: str = None,
) -> Ad:
    """Store generated ad in database."""
    ad = Ad(
        campaign_id=campaign_id,
        ad_type=ad_type,
        headline=headline,
        description=description,
        final_url=final_url,
        status="draft",
    )
    db.add(ad)
    await db.commit()
    await db.refresh(ad)
    return ad


@celery_app.task(bind=True, name="app.agents.content_generator.generate_content")
def generate_content(
    self: Task,
    tenant_id: str,
    content_type: str,
    strategy_id: str = None,
    topic: str = None,
    keywords: list = None,
    tone: str = "professional",
    length: str = "medium",
) -> dict:
    """
    Generate content (blog post, LinkedIn post, ad copy).
    """
    import asyncio

    async def _generate():
        async with async_session_maker() as db:
            try:
                tid = UUID(tenant_id)

                if content_type == "blog":
                    if not topic:
                        return {"error": "Topic is required for blog posts"}
                    return await _generate_blog(db, tid, topic, keywords or [], tone, length, strategy_id)

                elif content_type == "linkedin":
                    if not topic:
                        return {"error": "Topic is required for LinkedIn posts"}
                    return await _generate_linkedin(db, tid, topic, tone, strategy_id)

                elif content_type == "ad":
                    return {"error": "Use generate_ad_copy for ad generation"}

                else:
                    return {"error": f"Unknown content type: {content_type}"}

            except Exception as e:
                logger.error(f"Error generating content: {e}")
                return {"error": str(e)}

    return asyncio.run(_generate())


async def _generate_blog(
    db: AsyncSession,
    tenant_id: UUID,
    topic: str,
    keywords: list,
    tone: str,
    length: str,
    strategy_id: str = None,
) -> dict:
    """Generate SEO-optimized blog post."""
    # Determine word count based on length
    length_map = {"short": 800, "medium": 1500, "long": 2500}
    word_count = length_map.get(length, 1500)

    prompt_vars = {
        "topic": topic,
        "keywords": ", ".join(keywords) if keywords else "marketing",
        "tone": tone,
        "length": length,
        "word_count": word_count,
    }
    prompt = BLOG_POST_PROMPT.format(**prompt_vars)

    result = await openai_client.generate_json(prompt=prompt, response_model=dict)

    # Determine target channel
    target_channel = "blog"
    if strategy_id:
        strategy = await get_strategy(db, UUID(strategy_id))
        if strategy:
            target_channel = f"blog_strategy_{strategy.id}"

    # Store content
    content = await store_content(
        db=db,
        tenant_id=tenant_id,
        content_type="blog_post",
        title=result.get("title", topic),
        body=result.get("body", ""),
        meta_description=result.get("meta_description"),
        target_keyword=result.get("primary_keyword", keywords[0] if keywords else None),
        target_channel=target_channel,
        metadata={
            "word_count": result.get("word_count", word_count),
            "reading_time_minutes": result.get("reading_time_minutes", word_count // 200),
            "secondary_keywords": result.get("secondary_keywords", []),
            "suggested_internal_links": result.get("suggested_internal_links", []),
            "suggested_external_links": result.get("suggested_external_links", []),
        },
    )

    logger.info(f"Blog post generated for tenant {tenant_id}: {content.id}")
    return {"status": "success", "content_id": str(content.id), "title": content.title}


async def _generate_linkedin(
    db: AsyncSession,
    tenant_id: UUID,
    topic: str,
    tone: str,
    strategy_id: str = None,
) -> dict:
    """Generate LinkedIn post."""
    prompt_vars = {
        "topic": topic,
        "tone": tone,
    }
    prompt = LINKEDIN_POST_PROMPT.format(**prompt_vars)

    result = await openai_client.generate_json(prompt=prompt, response_model=dict)

    body = result.get("body", "")
    if result.get("hashtags"):
        body += "\n\n" + " ".join(result["hashtags"])

    # Store content
    content = await store_content(
        db=db,
        tenant_id=tenant_id,
        content_type="linkedin_post",
        title=result.get("hook", topic)[:100],
        body=body,
        target_channel="linkedin",
        metadata={
            "hook": result.get("hook"),
            "hashtags": result.get("hashtags", []),
            "call_to_action": result.get("call_to_action"),
        },
    )

    logger.info(f"LinkedIn post generated for tenant {tenant_id}: {content.id}")
    return {"status": "success", "content_id": str(content.id), "title": content.title}


@celery_app.task(bind=True, name="app.agents.content_generator.generate_blog_post")
def generate_blog_post(self: Task, tenant_id: str, strategy_id: str, keywords: list) -> dict:
    """Generate SEO-optimized blog post (legacy interface)."""
    return generate_content.apply_async(
        kwargs={
            "tenant_id": tenant_id,
            "content_type": "blog",
            "strategy_id": strategy_id,
            "keywords": keywords,
        }
    )


@celery_app.task(bind=True, name="app.agents.content_generator.generate_linkedin_post")
def generate_linkedin_post(self: Task, tenant_id: str, topic: str) -> dict:
    """Generate LinkedIn post (legacy interface)."""
    return generate_content.apply_async(
        kwargs={
            "tenant_id": tenant_id,
            "content_type": "linkedin",
            "topic": topic,
        }
    )


@celery_app.task(bind=True, name="app.agents.content_generator.generate_ad_copy")
def generate_ad_copy(self: Task, tenant_id: str, campaign_id: str, ad_type: str) -> dict:
    """
    Generate ad copy variations for A/B testing.
    """
    import asyncio

    async def _generate_ad():
        async with async_session_maker() as db:
            try:
                tid = UUID(tenant_id)
                cid = UUID(campaign_id)

                # Get onboarding data for target audience context
                onboarding = await get_tenant_onboarding(db, tid)
                target_audience = onboarding.target_audience_description or "General B2B audience"

                # Default product/service from onboarding
                product_service = onboarding.business_description or "Our product/service"

                prompt_vars = {
                    "variations": 3,
                    "ad_type": ad_type,
                    "product_service": product_service,
                    "target_audience": target_audience,
                }
                prompt = AD_COPY_PROMPT.format(**prompt_vars)

                result = await openai_client.generate_json(prompt=prompt, response_model=dict)

                variations = result.get("variations", [])
                stored_ads = []

                for var in variations:
                    headline = var.get("headline_1", "")
                    description = var.get("description", "")
                    if var.get("headline_2"):
                        headline += " | " + var.get("headline_2", "")
                    if var.get("headline_3"):
                        headline += " / " + var.get("headline_3", "")

                    ad = await store_ad(
                        db=db,
                        campaign_id=cid,
                        ad_type=ad_type,
                        headline=headline,
                        description=description,
                    )
                    stored_ads.append(str(ad.id))

                logger.info(f"Generated {len(stored_ads)} ad variations for campaign {campaign_id}")
                return {
                    "status": "success",
                    "ads": stored_ads,
                    "variations": len(stored_ads),
                }

            except Exception as e:
                logger.error(f"Error generating ad copy: {e}")
                return {"error": str(e)}

    return asyncio.run(_generate_ad())


@celery_app.task(bind=True, name="app.agents.content_generator.process_content_queue")
def process_content_queue(self: Task) -> dict:
    """Process queued content generation requests. Runs daily via Celery Beat."""
    # This would process a content queue table if one exists
    # For now, just return success
    logger.info("Content queue processor ran (no items in queue)")
    return {"status": "success", "processed": 0}
