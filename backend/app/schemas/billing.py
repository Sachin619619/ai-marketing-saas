"""
Schemas for Billing API
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from uuid import UUID
from datetime import datetime


class PlanRead(BaseModel):
    """Plan response."""
    id: str
    name: str
    monthly_price_cents: int
    annual_price_cents: int
    features: Dict[str, Any] = {}
    limits: Dict[str, Any] = {}
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class SubscriptionRead(BaseModel):
    """Subscription response."""
    id: UUID
    tenant_id: UUID
    plan_id: str
    status: str
    billing_period: str
    stripe_subscription_id: Optional[str] = None
    stripe_customer_id: Optional[str] = None
    razorpay_subscription_id: Optional[str] = None
    current_period_start: Optional[datetime] = None
    current_period_end: Optional[datetime] = None
    cancel_at_period_end: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class BillingPortalRequest(BaseModel):
    """Request to create billing portal session."""
    return_url: Optional[str] = None


class StripeCheckoutRequest(BaseModel):
    """Request to create Stripe checkout session."""
    plan_id: str
    billing_period: str = "monthly"  # monthly, annual
    customer_email: Optional[str] = None


class StripeWebhookPayload(BaseModel):
    """Stripe webhook payload (parsed from raw event)."""
    event_type: str
    data: Dict[str, Any] = {}


class RazorpayOrderRequest(BaseModel):
    """Request to create Razorpay order."""
    plan_id: str


class RazorpayVerifyRequest(BaseModel):
    """Request to verify Razorpay payment."""
    order_id: str
    razorpay_payment_id: str
    razorpay_signature: str


class SubscriptionCancelRequest(BaseModel):
    """Request to cancel subscription."""
    cancel_at_period_end: bool = True


class InvoiceRead(BaseModel):
    """Invoice response."""
    id: str
    tenant_id: UUID
    amount_cents: int
    currency: str
    status: str
    plan_id: str
    period_start: Optional[datetime] = None
    period_end: Optional[datetime] = None
    paid_at: Optional[datetime] = None
    invoice_pdf: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class UsageStats(BaseModel):
    """Usage statistics vs plan limits."""
    leads: Dict[str, Any] = {}
    campaigns: Dict[str, Any] = {}
    emails_sent_today: Dict[str, Any] = {}
    content_pieces: Dict[str, Any] = {}
