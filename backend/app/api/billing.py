"""
Billing API Routes
"""
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Optional
from uuid import UUID

from app.database import get_db
from app.deps import get_current_user, get_current_tenant
from app.models.user import User
from app.models.tenant import Tenant
from app.models.subscription import Subscription, Plan
from app.schemas.billing import (
    PlanRead,
    SubscriptionRead,
    BillingPortalRequest,
    StripeCheckoutRequest,
    RazorpayOrderRequest,
    RazorpayVerifyRequest,
    SubscriptionCancelRequest,
    UsageStats,
)
from app.integrations.stripe_client import stripe_client
from app.integrations.razorpay_client import razorpay_client
from app.config import settings

router = APIRouter(prefix="/api/v1/billing", tags=["billing"])


@router.get("/plans")
async def list_plans(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """List available billing plans."""
    result = await db.execute(
        select(Plan).where(Plan.is_active == True)
    )
    plans = result.scalars().all()

    return [PlanRead.model_validate(p) for p in plans]


@router.get("/subscription", response_model=SubscriptionRead)
async def get_subscription(
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Get current subscription."""
    result = await db.execute(
        select(Subscription).where(Subscription.tenant_id == tenant.id)
    )
    subscription = result.scalar_one_or_none()

    if not subscription:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No subscription found",
        )

    return SubscriptionRead.model_validate(subscription)


@router.post("/checkout")
async def create_stripe_checkout(
    request: StripeCheckoutRequest,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Create Stripe checkout session."""
    if not settings.STRIPE_SECRET_KEY:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Stripe not configured",
        )

    # Get plan
    plan_result = await db.execute(
        select(Plan).where(Plan.id == request.plan_id)
    )
    plan = plan_result.scalar_one_or_none()

    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Plan not found",
        )

    # Get or create Stripe customer
    subscription_result = await db.execute(
        select(Subscription).where(Subscription.tenant_id == tenant.id)
    )
    subscription = subscription_result.scalar_one_or_none()

    customer_id = None
    if subscription and subscription.stripe_customer_id:
        customer_id = subscription.stripe_customer_id

    # Price ID from plan (would need mapping)
    price_id = plan.id  # Or stripe_price_id field

    try:
        checkout_session = stripe_client.create_checkout_session(
            price_id=price_id,
            customer_id=customer_id,
            success_url=f"{settings.FRONTEND_URL}/billing/success",
            cancel_url=f"{settings.FRONTEND_URL}/billing",
        )

        return {
            "checkout_url": checkout_session.url,
            "session_id": checkout_session.id,
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to create checkout: {str(e)}",
        )


@router.post("/portal")
async def create_billing_portal(
    request: BillingPortalRequest,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Create Stripe customer portal session."""
    if not settings.STRIPE_SECRET_KEY:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Stripe not configured",
        )

    # Get subscription
    subscription_result = await db.execute(
        select(Subscription).where(Subscription.tenant_id == tenant.id)
    )
    subscription = subscription_result.scalar_one_or_none()

    if not subscription or not subscription.stripe_customer_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No Stripe customer found",
        )

    try:
        portal_session = stripe_client.create_billing_portal_session(
            customer_id=subscription.stripe_customer_id,
            return_url=request.return_url or settings.FRONTEND_URL,
        )

        return {"portal_url": portal_session.url}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to create portal: {str(e)}",
        )


@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """Handle Stripe webhook events."""
    if not settings.STRIPE_WEBHOOK_SECRET:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Webhook secret not configured",
        )

    # Get raw body
    body = await request.body()
    signature = request.headers.get("stripe-signature", "")

    try:
        event = stripe_client.construct_webhook_event(body, signature)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Webhook error: {str(e)}",
        )

    # Handle events
    if event["type"] == "checkout.session.completed":
        session = event["data"]["object"]
        # Update subscription
        customer_id = session.get("customer")
        subscription_id = session.get("subscription")

        if customer_id and subscription_id:
            result = await db.execute(
                select(Subscription).where(
                    Subscription.stripe_customer_id == customer_id
                )
            )
            subscription = result.scalar_one_or_none()
            if subscription:
                subscription.stripe_subscription_id = subscription_id
                subscription.status = "active"
                await db.commit()

    elif event["type"] == "customer.subscription.updated":
        subscription_data = event["data"]["object"]
        subscription_id = subscription_data.get("id")
        status_val = subscription_data.get("status")

        result = await db.execute(
            select(Subscription).where(
                Subscription.stripe_subscription_id == subscription_id
            )
        )
        subscription = result.scalar_one_or_none()
        if subscription:
            subscription.status = status_val
            await db.commit()

    elif event["type"] == "customer.subscription.deleted":
        subscription_data = event["data"]["object"]
        subscription_id = subscription_data.get("id")

        result = await db.execute(
            select(Subscription).where(
                Subscription.stripe_subscription_id == subscription_id
            )
        )
        subscription = result.scalar_one_or_none()
        if subscription:
            subscription.status = "cancelled"
            await db.commit()

    elif event["type"] == "invoice.payment_failed":
        invoice_data = event["data"]["object"]
        customer_id = invoice_data.get("customer")

        result = await db.execute(
            select(Subscription).where(
                Subscription.stripe_customer_id == customer_id
            )
        )
        subscription = result.scalar_one_or_none()
        if subscription:
            subscription.status = "past_due"
            await db.commit()

    return {"received": True}


@router.post("/razorpay/order")
async def create_razorpay_order(
    request: RazorpayOrderRequest,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Create Razorpay order for payment."""
    if not settings.RAZORPAY_KEY_ID:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Razorpay not configured",
        )

    # Get plan
    plan_result = await db.execute(
        select(Plan).where(Plan.id == request.plan_id)
    )
    plan = plan_result.scalar_one_or_none()

    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Plan not found",
        )

    result = razorpay_client.create_order(
        plan_id=request.plan_id,
        amount_cents=plan.monthly_price_cents,
        receipt=f"tenant_{tenant.id}_plan_{plan.id}",
    )

    return result


@router.post("/razorpay/verify")
async def verify_razorpay_payment(
    request: RazorpayVerifyRequest,
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Verify Razorpay payment."""
    verified = razorpay_client.verify_payment(
        order_id=request.order_id,
        razorpay_payment_id=request.razorpay_payment_id,
        razorpay_signature=request.razorpay_signature,
    )

    if not verified.get("verified"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Payment verification failed",
        )

    return {"message": "Payment verified", "status": "success"}


@router.post("/subscription/cancel")
async def cancel_subscription(
    request: SubscriptionCancelRequest,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Cancel current subscription."""
    result = await db.execute(
        select(Subscription).where(Subscription.tenant_id == tenant.id)
    )
    subscription = result.scalar_one_or_none()

    if not subscription:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No subscription found",
        )

    if subscription.stripe_subscription_id and settings.STRIPE_SECRET_KEY:
        stripe_client.cancel_subscription(
            subscription_id=subscription.stripe_subscription_id,
            at_period_end=request.cancel_at_period_end,
        )
    elif subscription.razorpay_subscription_id:
        await razorpay_client.cancel_subscription(
            subscription_id=subscription.razorpay_subscription_id,
            cancel_at_cycle_end=request.cancel_at_period_end,
        )

    subscription.cancel_at_period_end = request.cancel_at_period_end
    if request.cancel_at_period_end:
        subscription.status = "cancelled"
    await db.commit()

    return {"message": "Subscription cancellation scheduled"}
