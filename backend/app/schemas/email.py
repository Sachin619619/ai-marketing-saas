"""
Schemas for Email Campaigns and Sequences API
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from uuid import UUID
from datetime import datetime


# --- Email Campaign schemas ---

class EmailCampaignCreate(BaseModel):
    """Request to create an email campaign."""
    name: str = Field(..., min_length=1)
    campaign_type: str = Field(..., description="cold_email, newsletter, nurture_sequence, re_engagement")
    subject_line: str
    from_name: Optional[str] = None
    from_email: Optional[str] = None
    body: str
    target_segment: Dict[str, Any] = {}
    schedule_type: str = "immediate"  # immediate, scheduled, intelligent
    scheduled_at: Optional[datetime] = None


class EmailCampaignUpdate(BaseModel):
    """Request to update an email campaign."""
    name: Optional[str] = None
    subject_line: Optional[str] = None
    from_name: Optional[str] = None
    from_email: Optional[str] = None
    body: Optional[str] = None
    status: Optional[str] = None
    scheduled_at: Optional[datetime] = None


class EmailCampaignRead(BaseModel):
    """Email campaign response."""
    id: UUID
    tenant_id: UUID
    name: str
    campaign_type: str
    status: str
    subject_line: Optional[str] = None
    from_name: Optional[str] = None
    from_email: Optional[str] = None
    target_segment: Dict[str, Any] = {}
    schedule_type: str
    scheduled_at: Optional[datetime] = None
    stats_json: Dict[str, Any] = {}
    created_by: Optional[UUID] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class EmailCampaignStats(BaseModel):
    """Email campaign statistics."""
    campaign_id: UUID
    sent: int
    delivered: int
    opens: int
    clicks: int
    replies: int
    bounces: int
    unsubscribes: int
    open_rate: float
    click_rate: float
    reply_rate: float
    bounce_rate: float


class EmailCampaignList(BaseModel):
    items: List[EmailCampaignRead]
    total: int
    page: int
    size: int


# --- Email Sequence schemas ---

class EmailSequenceStep(BaseModel):
    """A single step in an email sequence."""
    step_order: int
    delay_days: int = 0
    subject: str
    body: str
    variant: Optional[str] = None  # A, B for A/B testing


class EmailSequenceCreate(BaseModel):
    """Request to create an email sequence."""
    name: str = Field(..., min_length=1)
    description: Optional[str] = None
    trigger_type: str = "manual"  # manual, lead_created, form_submit, campaign_enrolled
    trigger_data: Dict[str, Any] = {}
    steps: List[EmailSequenceStep] = []


class EmailSequenceUpdate(BaseModel):
    """Request to update an email sequence."""
    name: Optional[str] = None
    description: Optional[str] = None
    trigger_type: Optional[str] = None
    trigger_data: Optional[Dict[str, Any]] = None
    steps: Optional[List[EmailSequenceStep]] = None
    status: Optional[str] = None


class EmailSequenceRead(BaseModel):
    """Email sequence response."""
    id: UUID
    tenant_id: UUID
    name: str
    description: Optional[str] = None
    trigger_type: str
    trigger_data: Dict[str, Any] = {}
    steps: List[Dict[str, Any]] = []
    status: str
    total_enrollments: int
    completion_rate: float
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class SequenceEnrollRequest(BaseModel):
    """Request to enroll a lead in a sequence."""
    lead_ids: List[UUID] = Field(..., min_length=1)


class SequenceEnrollmentRead(BaseModel):
    """Sequence enrollment response."""
    id: UUID
    sequence_id: UUID
    lead_id: UUID
    current_step: int
    status: str
    enrolled_at: datetime
    completed_at: Optional[datetime] = None
    last_email_sent_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class EmailSequenceList(BaseModel):
    items: List[EmailSequenceRead]
    total: int
    page: int
    size: int


# --- Cold Email schemas ---

class ColdEmailSendRequest(BaseModel):
    """Request to send cold email campaign to leads."""
    lead_ids: List[UUID] = Field(..., min_length=1)
    campaign_id: Optional[UUID] = None


class EmailWebhookPayload(BaseModel):
    """Webhook payload from email provider."""
    event: str  # open, click, bounce, unsubscribe, etc.
    email: str
    timestamp: datetime
    metadata: Dict[str, Any] = {}
