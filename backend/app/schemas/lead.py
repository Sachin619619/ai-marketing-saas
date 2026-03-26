"""
Schemas for Lead CRM API
"""
from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List, Dict, Any
from uuid import UUID
from datetime import datetime


class LeadCreate(BaseModel):
    """Request to create a lead."""
    email: EmailStr
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    company_name: Optional[str] = None
    job_title: Optional[str] = None
    phone: Optional[str] = None
    linkedin_url: Optional[str] = None
    source: Optional[str] = None
    utm_source: Optional[str] = None
    utm_medium: Optional[str] = None
    utm_campaign: Optional[str] = None
    utm_content: Optional[str] = None
    utm_term: Optional[str] = None
    landing_page: Optional[str] = None
    referrer_url: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    industry: Optional[str] = None
    company_size: Optional[str] = None
    lifecycle_stage: Optional[str] = None
    owner_id: Optional[UUID] = None
    custom_fields: Dict[str, Any] = {}


class LeadUpdate(BaseModel):
    """Request to update a lead."""
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    company_name: Optional[str] = None
    job_title: Optional[str] = None
    phone: Optional[str] = None
    linkedin_url: Optional[str] = None
    source: Optional[str] = None
    lifecycle_stage: Optional[str] = None
    status: Optional[str] = None
    owner_id: Optional[UUID] = None
    last_contacted_at: Optional[datetime] = None
    next_follow_up: Optional[datetime] = None
    notes: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    industry: Optional[str] = None
    company_size: Optional[str] = None
    custom_fields: Optional[Dict[str, Any]] = None


class LeadRead(BaseModel):
    """Lead response schema."""
    id: UUID
    tenant_id: UUID
    email: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    company_name: Optional[str] = None
    job_title: Optional[str] = None
    phone: Optional[str] = None
    linkedin_url: Optional[str] = None
    source: Optional[str] = None
    utm_source: Optional[str] = None
    utm_medium: Optional[str] = None
    utm_campaign: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    industry: Optional[str] = None
    company_size: Optional[str] = None
    lead_score: int
    lead_grade: Optional[str] = None
    lifecycle_stage: Optional[str] = None
    owner_id: Optional[UUID] = None
    status: str
    converted_at: Optional[datetime] = None
    converted_deal_value_cents: Optional[int] = None
    last_contacted_at: Optional[datetime] = None
    next_follow_up: Optional[datetime] = None
    notes: Optional[str] = None
    custom_fields: Dict[str, Any] = {}
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class LeadActivityCreate(BaseModel):
    """Request to add a lead activity."""
    activity_type: str = Field(..., description="email_sent, email_opened, email_clicked, call, meeting, note, status_change")
    description: Optional[str] = None
    metadata: Dict[str, Any] = {}


class LeadActivityRead(BaseModel):
    """Lead activity response."""
    id: UUID
    lead_id: UUID
    activity_type: str
    description: Optional[str] = None
    metadata: Dict[str, Any] = {}
    created_by: Optional[UUID] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class LeadScoreRead(BaseModel):
    """Lead score breakdown."""
    id: UUID
    lead_id: UUID
    score_breakdown: Dict[str, float]
    total_score: int
    grade: Optional[str] = None
    scoring_model_version: Optional[str] = None
    calculated_at: datetime

    model_config = {"from_attributes": True}


class LeadScoreResponse(BaseModel):
    """Lead score response with breakdown."""
    lead_id: UUID
    total_score: int
    grade: str
    breakdown: Dict[str, float]
    scoring_model_version: str = "1.0"


class LeadList(BaseModel):
    items: List[LeadRead]
    total: int
    page: int
    size: int


class LeadDetail(BaseModel):
    """Lead detail with activities and score."""
    lead: LeadRead
    activities: List[LeadActivityRead] = []
    latest_score: Optional[LeadScoreRead] = None


class LeadFilter(BaseModel):
    """Filter parameters for lead listing."""
    status: Optional[str] = None
    lifecycle_stage: Optional[str] = None
    lead_grade: Optional[str] = None
    source: Optional[str] = None
    owner_id: Optional[UUID] = None
    search: Optional[str] = None  # email, name, company search
