"""
LinkedIn Ads API Client
"""
import logging
from typing import Optional, Dict, Any, List

import httpx

from app.config import settings

logger = logging.getLogger(__name__)


class LinkedInAdsClient:
    """
    LinkedIn Ads API client for campaign management and reporting.
    Uses LinkedIn Marketing API v202401.
    """

    def __init__(self, access_token: str = None):
        self.access_token = access_token
        self.client_id = settings.LINKEDIN_CLIENT_ID
        self.client_secret = settings.LINKEDIN_CLIENT_SECRET
        self.base_url = "https://api.linkedin.com/rest"
        self.version = "202401"

    def _get_headers(self) -> dict:
        """Get request headers with authorization."""
        return {
            "Authorization": f"Bearer {self.access_token}",
            "Content-Type": "application/json",
            "LinkedIn-Version": self.version,
            "X-Restli-Protocol-Version": "2.0.0",
        }

    async def _request(self, method: str, endpoint: str, data: dict = None, params: dict = None) -> dict:
        """Make authenticated request to LinkedIn Ads API."""
        url = f"{self.base_url}/{endpoint}"
        headers = self._get_headers()

        async with httpx.AsyncClient() as client:
            if method == "GET":
                response = await client.get(url, headers=headers, params=params)
            elif method == "POST":
                response = await client.post(url, headers=headers, json=data)
            elif method == "PUT":
                response = await client.put(url, headers=headers, json=data)
            elif method == "DELETE":
                response = await client.delete(url, headers=headers)
            else:
                raise ValueError(f"Unsupported HTTP method: {method}")

            if response.status_code >= 400:
                logger.error(f"LinkedIn Ads API error: {response.text}")
                # Don't raise for expected errors
                if response.status_code == 404:
                    return {"status": "not_found"}
                return {"status": "error", "message": response.text}

            if response.text:
                return response.json()
            return {"status": "success"}

    async def create_campaign(
        self,
        name: str,
        objective: str = "LEAD_GENERATION",
        budget_amount_cents: int = None,
        campaign_type: str = "SPONSORED_UPDATES",
    ) -> dict:
        """
        Create a new LinkedIn Ads campaign.

        Args:
            name: Campaign name
            objective: CAMPAIGN_OBJECTIVE enum (LEAD_GENERATION, CONVERSIONS, etc.)
            budget_amount_cents: Total or daily budget in cents
            campaign_type: Type of campaign (SPONSORED_UPDATES, TEXT_AD, etc.)

        Returns:
            Created campaign info with ID
        """
        # Map campaign type to LinkedIn type
        type_map = {
            "SPONSORED_UPDATES": "SPONSORED_UPDATES",
            "TEXT_AD": "TEXT_AD",
            "SPONSORED_INMAIL": "SPONSORED_INMAIL",
            "DYNAMIC_AD": "DYNAMIC_AD",
        }
        linkedin_type = type_map.get(campaign_type, "SPONSORED_UPDATES")

        # Map objective
        objective_map = {
            "LEAD_GENERATION": "LEAD_GENERATION",
            "CONVERSIONS": "CONVERSIONS",
            "WEBSITE_VISITS": "WEBSITE_VISITS",
            "BRAND_AWARENESS": "BRAND_AWARENESS",
            "WEBSITE_CONVERSIONS": "WEBSITE_CONVERSIONS",
        }
        linkedin_objective = objective_map.get(objective, "LEAD_GENERATION")

        campaign_data = {
            "name": name,
            "status": "PAUSED",
            "campaignType": linkedin_type,
            "objectiveType": linkedin_objective,
            "locale": {
                "country": "US",
                "language": "en",
            },
        }

        if budget_amount_cents:
            campaign_data["dailyBudget"] = {
                "amount": str(budget_amount_cents / 100),
                "currencyCode": "USD",
            }

        try:
            result = await self._request(
                "POST",
                "campaigns",
                campaign_data,
            )

            campaign_id = result.get("id")
            return {
                "status": "success",
                "campaign_id": campaign_id,
                "name": name,
            }
        except Exception as e:
            logger.error(f"Error creating LinkedIn campaign: {e}")
            return {"status": "error", "message": str(e)}

    async def create_ad_set(
        self,
        campaign_id: str,
        targeting: dict = None,
        budget_amount_cents: int = None,
        name: str = None,
    ) -> dict:
        """
        Create an ad set within a campaign.

        Args:
            campaign_id: Parent campaign ID
            targeting: Targeting configuration (locations, industries, job titles, etc.)
            budget_amount_cents: Budget for this ad set
            name: Ad set name

        Returns:
            Created ad set info with ID
        """
        ad_set_data = {
            "campaign": f"urn:li:sponsoredCampaign:{campaign_id}",
            "status": "PAUSED",
            "name": name or f"Ad Set for Campaign {campaign_id}",
            "optimization": {
                "optimizationGoalType": "MAXIMIZE_CLICKS",
            },
            "bidding": {
                "bidType": "CPC",
                "maxCpcBid": {
                    "amount": "1.00",
                    "currencyCode": "USD",
                },
            },
        }

        if budget_amount_cents:
            ad_set_data["dailyBudget"] = {
                "amount": str(budget_amount_cents / 100),
                "currencyCode": "USD",
            }

        if targeting:
            # Build LinkedIn targeting specification
            targeting_dict = {}

            if targeting.get("locations"):
                targeting_dict["linkedinLocations"] = [
                    {"type": "COUNTRY", "urn": f"urn:li:country:{loc}"} for loc in targeting["locations"]
                ]

            if targeting.get("industries"):
                targeting_dict["linkedinIndustries"] = [
                    {"type": "INDUSTRY", "urn": f"urn:li:industry:{ind}"} for ind in targeting["industries"]
                ]

            if targeting.get("job_titles"):
                targeting_dict["interfaceLocales"] = [
                    {"country": loc} for loc in ["US", "GB", "CA"]
                ]

            if targeting_dict:
                ad_set_data["targeting"] = targeting_dict

        try:
            result = await self._request(
                "POST",
                "adSets",
                ad_set_data,
            )

            ad_set_id = result.get("id")
            return {
                "status": "success",
                "ad_set_id": ad_set_id,
                "campaign_id": campaign_id,
            }
        except Exception as e:
            logger.error(f"Error creating ad set: {e}")
            return {"status": "error", "message": str(e)}

    async def create_sponsored_content(
        self,
        ad_set_id: str,
        content: dict,
        content_type: str = "STATUS_UPDATE",
    ) -> dict:
        """
        Create sponsored content (ads) within an ad set.

        Args:
            ad_set_id: The ad set ID
            content: Content dict with message text, etc.
            content_type: Type of sponsored content

        Returns:
            Created creative info with ID
        """
        # Create the content first (a simple text post)
        if content_type == "STATUS_UPDATE":
            # Create a simple text update
            post_content = {
                "author": f"urn:li:organization:{settings.LINKEDIN_CLIENT_ID}",  # Would be actual org URN
                "lifecycleState": "PUBLISHED",
                "specificContent": {
                    "com.linkedin.ugc.ShareContent": {
                        "shareCommentary": {
                            "text": content.get("text", content.get("body", "")),
                        },
                        "shareMediaCategory": "NONE",
                    }
                },
                "visibility": {
                    "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
                },
            }

            try:
                post_result = await self._request(
                    "POST",
                    "ugcPosts",
                    post_content,
                )
                content_urn = post_result.get("id")
            except Exception as e:
                logger.warning(f"Could not create UGC post: {e}")
                content_urn = None

        # Create the sponsored content (creative)
        creative_data = {
            "name": f"Sponsored Content for Ad Set {ad_set_id}",
            "status": "PAUSED",
            "runSchedule": {
                "start": 0,  # Would be actual timestamps
            },
            "adUnit": {
                "type": "TEXT",
            },
            "campaign": f"urn:li:sponsoredCampaign:{ad_set_id}",
        }

        if content_urn:
            creative_data["content"] = {
                "type": "UGC_POST",
                "urn": f"urn:li:ugcPost:{content_urn}",
            }

        try:
            result = await self._request(
                "POST",
                "creatives",
                creative_data,
            )

            creative_id = result.get("id")
            return {
                "status": "success",
                "creative_id": creative_id,
                "ad_set_id": ad_set_id,
                "content_urn": content_一碗,
            }
        except Exception as e:
            logger.error(f"Error creating sponsored content: {e}")
            return {"status": "error", "message": str(e)}

    async def get_campaign_stats(self, campaign_id: str, time_range: dict = None) -> dict:
        """
        Get performance statistics for a campaign.

        Args:
            campaign_id: The campaign ID
            time_range: Optional time range for metrics (pivot, timeGranularity, etc.)

        Returns:
            Campaign metrics including impressions, clicks, spend, etc.
        """
        # LinkedIn uses a different metrics API
        params = {
            "campaign": [f"urn:li:sponsoredCampaign:{campaign_id}"],
            "fields": "urn,id,reference,impressions,clicks,socialInteractions,totalEngagements,costInUsd,conversionValueInUsd",
        }

        if time_range:
            params["timeGranzularity"] = time_range.get("granularity", "MONTHLY")
            params["timeRange.start"] = time_range.get("start", 0)
            params["timeRange.end"] = time_range.get("end", 0)

        try:
            result = await self._request(
                "GET",
                "adAnalytics",
                params=params,
            )

            # Parse analytics response
            values = result.get("values", [])
            if not values:
                return {
                    "campaign_id": campaign_id,
                    "impressions": 0,
                    "clicks": 0,
                    "spend_cents": 0,
                    "conversions": 0,
                    "ctr": 0,
                    "cpc_cents": 0,
                }

            # Aggregate metrics
            total_impressions = 0
            total_clicks = 0
            total_spend = 0.0
            total_conversions = 0

            for val in values:
                metrics = val.get("metrics", {})
                total_impressions += metrics.get("impressions", 0)
                total_clicks += metrics.get("clicks", 0)
                spend = metrics.get("costInUsd", {})
                if isinstance(spend, dict):
                    total_spend += float(spend.get("value", 0))
                else:
                    total_spend += float(spend or 0)
                total_conversions += metrics.get("conversionValueInUsd", 0)

            ctr = (total_clicks / total_impressions * 100) if total_impressions > 0 else 0
            cpc = (total_spend / total_clicks * 100) if total_clicks > 0 else 0  # In cents

            return {
                "campaign_id": campaign_id,
                "impressions": total_impressions,
                "clicks": total_clicks,
                "spend_cents": int(total_spend * 100),
                "conversions": int(total_conversions),
                "ctr": round(ctr, 2),
                "cpc_cents": int(cpc),
                "roas": (total_conversions * 100) / (total_spend * 100) if total_spend > 0 else 0,
            }
        except Exception as e:
            logger.error(f"Error getting campaign stats: {e}")
            return {"status": "error", "message": str(e)}

    async def list_campaigns(self) -> List[dict]:
        """List all campaigns."""
        params = {
            "fields": "id,name,status,campaignType,objectiveType,dailyBudget",
        }

        try:
            result = await self._request(
                "GET",
                "campaigns",
                params=params,
            )

            campaigns = []
            for item in result.get("elements", []):
                budget = item.get("dailyBudget", {})
                budget_amount = 0
                if isinstance(budget, dict):
                    budget_amount = int(float(budget.get("amount", 0)) * 100)

                campaigns.append({
                    "campaign_id": item.get("id"),
                    "name": item.get("name", ""),
                    "status": item.get("status", ""),
                    "type": item.get("campaignType", ""),
                    "objective": item.get("objectiveType", ""),
                    "daily_budget_cents": budget_amount,
                })

            return campaigns
        except Exception as e:
            logger.error(f"Error listing campaigns: {e}")
            return []

    async def pause_campaign(self, campaign_id: str) -> dict:
        """Pause a campaign."""
        data = {"status": "PAUSED"}

        try:
            await self._request(
                "POST",
                f"campaigns/{campaign_id}",
                data,
            )
            return {"status": "success", "campaign_id": campaign_id, "new_status": "PAUSED"}
        except Exception as e:
            logger.error(f"Error pausing campaign: {e}")
            return {"status": "error", "message": str(e)}

    async def resume_campaign(self, campaign_id: str) -> dict:
        """Resume (activate) a paused campaign."""
        data = {"status": "ACTIVE"}

        try:
            await self._request(
                "POST",
                f"campaigns/{campaign_id}",
                data,
            )
            return {"status": "success", "campaign_id": campaign_id, "new_status": "ACTIVE"}
        except Exception as e:
            logger.error(f"Error resuming campaign: {e}")
            return {"status": "error", "message": str(e)}
