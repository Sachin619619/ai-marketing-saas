from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from uuid import UUID
from datetime import datetime


class OnboardingStepBusinessInfo(BaseModel):
    business_name: str = Field(..., min_length=1, max_length=255)
    business_type: Optional[str] = None
    industry: Optional[str] = None
    business_description: Optional[str] = None


class OnboardingStepAudience(BaseModel):
    target_audience_description: Optional[str] = None
    audience_age_range: Optional[str] = None
    audience_locations: Optional[List[str]] = None
    audience_interests: Optional[List[str]] = None
    pain_points: Optional[List[str]] = None
    competitors: Optional[List[str]] = None


class OnboardingStepBudget(BaseModel):
    monthly_marketing_budget_cents: Optional[int] = Field(None, ge=0)
    preferred_channels: Optional[List[str]] = None
    current_marketing_channels: Optional[List[str]] = None
    has_google_ads_account: bool = False
    has_linkedin_ads_account: bool = False
    has_analytics: bool = False


class OnboardingStepGoals(BaseModel):
    primary_goals: Optional[List[str]] = None
    secondary_goals: Optional[List[str]] = None


class OnboardingResponseBase(BaseModel):
    business_name: Optional[str] = None
    business_type: Optional[str] = None
    industry: Optional[str] = None
    business_description: Optional[str] = None
    target_audience_description: Optional[str] = None
    audience_age_range: Optional[str] = None
    audience_locations: Optional[List[str]] = None
    audience_interests: Optional[List[str]] = None
    pain_points: Optional[List[str]] = None
    competitors: Optional[List[str]] = None
    monthly_marketing_budget_cents: Optional[int] = None
    primary_goals: Optional[List[str]] = None
    secondary_goals: Optional[List[str]] = None
    preferred_channels: Optional[List[str]] = None
    current_marketing_channels: Optional[List[str]] = None
    has_google_ads_account: bool = False
    has_linkedin_ads_account: bool = False
    has_analytics: bool = False


class OnboardingCreate(OnboardingResponseBase):
    tenant_id: UUID


class OnboardingUpdate(BaseModel):
    business_name: Optional[str] = None
    business_type: Optional[str] = None
    industry: Optional[str] = None
    business_description: Optional[str] = None
    target_audience_description: Optional[str] = None
    audience_age_range: Optional[str] = None
    audience_locations: Optional[List[str]] = None
    audience_interests: Optional[List[str]] = None
    pain_points: Optional[List[str]] = None
    competitors: Optional[List[str]] = None
    monthly_marketing_budget_cents: Optional[int] = None
    primary_goals: Optional[List[str]] = None
    secondary_goals: Optional[List[str]] = None
    preferred_channels: Optional[List[str]] = None
    current_marketing_channels: Optional[List[str]] = None
    has_google_ads_account: Optional[bool] = None
    has_linkedin_ads_account: Optional[bool] = None
    has_analytics: Optional[bool] = None
    completion_status: Optional[str] = None


class OnboardingRead(OnboardingResponseBase):
    id: UUID
    tenant_id: UUID
    icp_json: Optional[Dict[str, Any]] = None
    completion_status: str = "in_progress"
    completed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class OnboardingStatus(BaseModel):
    current_step: int
    total_steps: int = 4
    completion_status: str
    is_complete: bool
    icp_generated: bool
