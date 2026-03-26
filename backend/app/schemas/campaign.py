"""
Schemas for Campaign API
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from uuid import UUID
from datetime import datetime, date


class CampaignCreate(BaseModel):
    """Request to create a campaign."""
    name: str = Field(..., min_length=1, max_length=255)
    campaign_type: str = Field(..., description="google_ads, linkedin_ads, email, content, seo")
    strategy_id: Optional[UUID] = None
    budget_daily_cents: Optional[int] = Field(None, ge=0)
    budget_total_cents: Optional[int] = Field(None, ge=0)
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    targeting: Dict[str, Any] = {}
    ad_network: Optional[str] = None
    platform: Optional[str] = Field(None, description="google_ads, linkedin_ads")


class CampaignUpdate(BaseModel):
    """Request to update a campaign."""
    name: Optional[str] = None
    status: Optional[str] = None
    budget_daily_cents: Optional[int] = None
    budget_total_cents: Optional[int] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    targeting: Optional[Dict[str, Any]] = None


class CampaignRead(BaseModel):
    """Campaign response."""
    id: UUID
    tenant_id: UUID
    strategy_id: Optional[UUID] = None
    name: str
    campaign_type: str
    status: str
    budget_daily_cents: Optional[int] = None
    budget_total_cents: Optional[int] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    targeting: Dict[str, Any] = {}
    ad_network: Optional[str] = None
    campaign_metadata: Dict[str, Any] = {}
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class CampaignDetail(CampaignRead):
    """Campaign detail with performance metrics."""
    performance: Optional[Dict[str, Any]] = None


class CampaignList(BaseModel):
    items: List[CampaignRead]
    total: int
    page: int
    size: int


# --- Ad schemas ---

class AdCreate(BaseModel):
    """Request to create an ad."""
    campaign_id: UUID
    ad_type: str = Field(..., description="search_ad, display_ad, video_ad, carousel, linkedin_message_ad")
    headline: Optional[str] = None
    description: Optional[str] = None
    final_url: Optional[str] = None
    display_url: Optional[str] = None
    creative_json: Dict[str, Any] = {}


class AdRead(BaseModel):
    """Ad response."""
    id: UUID
    ad_group_id: Optional[UUID] = None
    campaign_id: UUID
    ad_type: str
    headline: Optional[str] = None
    description: Optional[str] = None
    final_url: Optional[str] = None
    display_url: Optional[str] = None
    creative_json: Dict[str, Any] = {}
    status: str
    ab_test_variant: Optional[str] = None
    impressions_count: int
    clicks_count: int
    conversions_count: int
    cost_cents: int
    ctr: float
    cpc_cents: float
    conversion_rate: float
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class AdList(BaseModel):
    items: List[AdRead]
    total: int


# --- Ad Group schemas ---

class AdGroupCreate(BaseModel):
    """Request to create an ad group."""
    name: str
    campaign_id: UUID
    bid_strategy: Optional[str] = None
    bids: Dict[str, Any] = {}
    targeting: Dict[str, Any] = {}


class AdGroupRead(BaseModel):
    """Ad group response."""
    id: UUID
    campaign_id: UUID
    name: str
    status: str
    bid_strategy: Optional[str] = None
    bids: Dict[str, Any] = {}
    targeting: Dict[str, Any] = {}
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


# --- Campaign Performance ---

class CampaignPerformance(BaseModel):
    """Campaign performance metrics."""
    campaign_id: UUID
    impressions: int
    clicks: int
    cost_cents: int
    conversions: int
    ctr: float
    cpc_cents: float
    conversion_rate: float
    cpa_cents: Optional[float] = None
    roas: Optional[float] = None
