import stripe as stripe_lib
from app.config import settings


class StripeClient:
    def __init__(self):
        stripe_lib.api_key = settings.STRIPE_SECRET_KEY
        self.stripe = stripe_lib

    def create_customer(self, email: str, name: str, metadata: dict = None):
        """Create a Stripe customer."""
        return self.stripe.Customer.create(
            email=email,
            name=name,
            metadata=metadata or {},
        )

    def create_subscription(
        self,
        customer_id: str,
        price_id: str,
        billing_period: str = "month",
    ):
        """Create a subscription."""
        return self.stripe.Subscription.create(
            customer=customer_id,
            items=[{"price": price_id}],
            billing_scheme="tiered",
            billing_cycle_anchor_config={"anchored": True} if billing_period == "annual" else None,
        )

    def cancel_subscription(self, subscription_id: str, at_period_end: bool = True):
        """Cancel a subscription."""
        if at_period_end:
            return self.stripe.Subscription.modify(
                subscription_id,
                cancel_at_period_end=True,
            )
        return self.stripe.Subscription.cancel(subscription_id)

    def create_checkout_session(
        self,
        price_id: str,
        customer_id: str = None,
        success_url: str = None,
        cancel_url: str = None,
    ):
        """Create a Stripe Checkout session."""
        return self.stripe.checkout.Session.create(
            customer=customer_id,
            payment_method_types=["card"],
            line_items=[{"price": price_id, "quantity": 1}],
            mode="subscription",
            success_url=success_url,
            cancel_url=cancel_url,
        )

    def create_billing_portal_session(self, customer_id: str, return_url: str):
        """Create a billing portal session."""
        return self.stripe.billing_portal.Session.create(
            customer=customer_id,
            return_url=return_url,
        )

    def construct_webhook_event(self, payload: bytes, signature: str):
        """Construct a webhook event from payload and signature."""
        return self.stripe.Webhook.construct_event(
            payload,
            signature,
            settings.STRIPE_WEBHOOK_SECRET,
        )


stripe_client = StripeClient()
