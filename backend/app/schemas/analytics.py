"""
Schemas for Analytics API
"""
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from uuid import UUID
from datetime import datetime


class AnalyticsOverview(BaseModel):
    """Dashboard overview metrics."""
    total_leads: int
    new_leads_this_month: int
    total_campaigns: int
    active_campaigns: int
    total_content_pieces: int
    total_revenue_attributed_cents: int
    average_lead_score: float
    conversion_rate: float
    cac_cents: Optional[int] = None
    roas: Optional[float] = None


class ChannelMetrics(BaseModel):
    """Performance metrics for a single channel."""
    channel: str
    impressions: int
    clicks: int
    cost_cents: int
    conversions: int
    ctr: float
    cpc_cents: float
    cpa_cents: float
    roas: float


class ChannelPerformance(BaseModel):
    """Channel performance breakdown."""
    channels: List[ChannelMetrics]
    date_range_start: datetime
    date_range_end: datetime


class LeadFunnelMetrics(BaseModel):
    """Lead funnel metrics."""
    stage: str
    count: int
    conversion_rate: Optional[float] = None


class LeadFunnel(BaseModel):
    """Lead funnel data."""
    funnel: List[LeadFunnelMetrics]
    total_leads: int
    date_range_start: datetime
    date_range_end: datetime


class CampaignPerformanceItem(BaseModel):
    """Performance metrics for a single campaign."""
    campaign_id: UUID
    campaign_name: str
    campaign_type: str
    status: str
    impressions: int
    clicks: int
    cost_cents: int
    conversions: int
    ctr: float
    cpc_cents: float
    cpa_cents: float
    roas: float


class CampaignPerformanceAnalytics(BaseModel):
    """Campaign performance analytics."""
    campaigns: List[CampaignPerformanceItem]
    total_impressions: int
    total_clicks: int
    total_cost_cents: int
    total_conversions: int
    average_ctr: float
    average_roas: float
    date_range_start: datetime
    date_range_end: datetime


class DateRangeFilter(BaseModel):
    """Date range filter for analytics."""
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    preset: Optional[str] = None  # 7d, 30d, 90d
