"""
Schemas for Strategy API
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from uuid import UUID
from datetime import datetime


# --- ICP schemas ---

class ICPDemographicProfile(BaseModel):
    age_range: Optional[str] = None
    income_range: Optional[str] = None
    job_titles: List[str] = []
    industries: List[str] = []
    company_sizes: List[str] = []
    locations: List[str] = []


class ICPsychographicProfile(BaseModel):
    values: List[str] = []
    interests: List[str] = []
    lifestyle: List[str] = []
    personality_traits: List[str] = []


class ICBehavioralPatterns(BaseModel):
    preferred_channels: List[str] = []
    content_types: List[str] = []
    purchase_behaviors: List[str] = []
    decision_making_process: List[str] = []


class ICPainPoint(BaseModel):
    pain_point: str
    severity: float = Field(ge=0, le=10)


class ICGoal(BaseModel):
    goal: str
    priority: int = 1


class ICBuyingTrigger(BaseModel):
    trigger: str
    description: Optional[str] = None


class ICMediaConsumption(BaseModel):
    social_platforms: List[str] = []
    blogs: List[str] = []
    newsletters: List[str] = []
    podcasts: List[str] = []


class ICPJson(BaseModel):
    demographic_profile: ICPDemographicProfile
    psychographic_profile: ICPsychographicProfile
    behavioral_patterns: ICBehavioralPatterns
    pain_points: List[ICPainPoint] = []
    goals: List[ICGoal] = []
    objections: List[str] = []
    buying_triggers: List[ICBuyingTrigger] = []
    media_consumption: ICMediaConsumption = ICMediaConsumption()


# --- Strategy schemas ---

class FunnelStepItem(BaseModel):
    stage: str  # awareness, consideration, conversion, retention
    name: str
    description: Optional[str] = None
    target_actions: List[str] = []
    recommended_channels: List[str] = []
    kpis: Dict[str, Any] = {}


class ChannelAllocationItem(BaseModel):
    channel: str
    budget_percentage: float = Field(ge=0, le=100)
    expected_outcomes: Dict[str, Any] = {}
    priority: int = 1
    notes: Optional[str] = None


class RecommendedTool(BaseModel):
    name: str
    purpose: str
    estimated_cost: Optional[str] = None


class StrategyKPIs(BaseModel):
    overall_roas_target: Optional[float] = None
    cpl_target: Optional[float] = None
    cac_target: Optional[float] = None


class StrategyGenerate(BaseModel):
    """Request to generate a new strategy."""
    name: Optional[str] = None
    regenerate: bool = False


class StrategyICP(BaseModel):
    """Request to generate ICP."""
    pass  # No input needed, uses tenant's onboarding data


class StrategyRead(BaseModel):
    id: UUID
    tenant_id: UUID
    name: str
    summary: Optional[str] = None
    icp_json: Dict[str, Any]
    funnel_plan: List[Dict[str, Any]]
    channel_allocations: List[Dict[str, Any]]
    recommended_tools: List[Dict[str, Any]] = []
    timeline_weeks: Optional[int] = None
    kpis: Dict[str, Any] = {}
    status: str
    generated_by: str
    version: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class StrategyList(BaseModel):
    items: List[StrategyRead]
    total: int
    page: int
    size: int


class FunnelStepRead(BaseModel):
    id: UUID
    strategy_id: UUID
    step_order: int
    name: str
    stage: str
    description: Optional[str] = None
    target_actions: List[str] = []
    recommended_channels: List[str] = []
    kpis: Dict[str, Any] = {}
    created_at: datetime

    model_config = {"from_attributes": True}


class ChannelAllocationRead(BaseModel):
    id: UUID
    strategy_id: UUID
    channel: str
    budget_percentage: float
    expected_outcomes: Dict[str, Any] = {}
    priority: int
    notes: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class StrategyDetail(BaseModel):
    strategy: StrategyRead
    funnel_steps: List[FunnelStepRead] = []
    channel_allocations: List[ChannelAllocationRead] = []
