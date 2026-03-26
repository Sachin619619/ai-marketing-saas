"""
Schemas for Content API
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from uuid import UUID
from datetime import datetime


# --- Content schemas ---

class ContentGenerate(BaseModel):
    """Request to generate content."""
    content_type: str = Field(..., description="Type: blog, linkedin, ad")
    topic: Optional[str] = None
    keywords: List[str] = []
    strategy_id: Optional[UUID] = None
    tone: str = "professional"
    length: str = "medium"  # short, medium, long


class BlogGenerate(BaseModel):
    """Request to generate a blog post."""
    topic: str = Field(..., min_length=1)
    keywords: List[str] = []
    strategy_id: Optional[UUID] = None
    tone: str = "professional"
    length: str = "medium"


class LinkedInGenerate(BaseModel):
    """Request to generate a LinkedIn post."""
    topic: str = Field(..., min_length=1)
    tone: str = "professional"


class AdGenerate(BaseModel):
    """Request to generate ad copies."""
    ad_type: str = Field(..., description="google_search, linkedin_sponsored, facebook")
    product_service: str = Field(..., min_length=1)
    campaign_id: UUID
    variations: int = Field(default=3, ge=1, le=10)


class ContentUpdate(BaseModel):
    """Request to update content."""
    title: Optional[str] = None
    body: Optional[str] = None
    meta_description: Optional[str] = None
    target_keyword: Optional[str] = None
    target_channel: Optional[str] = None
    status: Optional[str] = None
    scheduled_at: Optional[datetime] = None


class ContentRead(BaseModel):
    id: UUID
    tenant_id: UUID
    strategy_id: Optional[UUID] = None
    content_type: str
    title: Optional[str] = None
    body: str
    meta_description: Optional[str] = None
    target_keyword: Optional[str] = None
    target_channel: Optional[str] = None
    status: str
    scheduled_at: Optional[datetime] = None
    published_at: Optional[datetime] = None
    version: int
    parent_content_id: Optional[UUID] = None
    metadata: Dict[str, Any] = {}
    created_by: Optional[UUID] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ContentList(BaseModel):
    items: List[ContentRead]
    total: int
    page: int
    size: int


class ContentVersionRead(BaseModel):
    id: UUID
    content_id: UUID
    version: int
    title: Optional[str] = None
    body: str
    change_summary: Optional[str] = None
    created_by: Optional[UUID] = None
    created_at: datetime

    model_config = {"from_attributes": True}
