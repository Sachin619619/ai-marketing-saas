# Models module - exports all SQLAlchemy models

from app.models.user import User
from app.models.tenant import Tenant
from app.models.subscription import Subscription, Plan
from app.models.onboarding import OnboardingResponse
from app.models.strategy import Strategy, FunnelStep, ChannelAllocation
from app.models.content import Content, ContentVersion
from app.models.campaign import Campaign, AdGroup, Ad
from app.models.lead import Lead, LeadActivity, LeadScore
from app.models.email_campaign import EmailCampaign, EmailSequence, EmailSequenceEnrollment, EmailEvent
from app.models.events import (
    AnalyticsEvent,
    OptimizationLog,
    AdAccount,
    Notification,
    AuditLog,
    Integration,
)
from app.models.role import Role, UserRole

__all__ = [
    # User & Auth
    "User",
    "Role",
    "UserRole",
    # Tenant & Billing
    "Tenant",
    "Subscription",
    "Plan",
    # Onboarding
    "OnboardingResponse",
    # Strategy
    "Strategy",
    "FunnelStep",
    "ChannelAllocation",
    # Content
    "Content",
    "ContentVersion",
    # Campaigns & Ads
    "Campaign",
    "AdGroup",
    "Ad",
    # Leads & CRM
    "Lead",
    "LeadActivity",
    "LeadScore",
    # Email
    "EmailCampaign",
    "EmailSequence",
    "EmailSequenceEnrollment",
    "EmailEvent",
    # Events & Logs
    "AnalyticsEvent",
    "OptimizationLog",
    "AdAccount",
    "Notification",
    "AuditLog",
    "Integration",
]
