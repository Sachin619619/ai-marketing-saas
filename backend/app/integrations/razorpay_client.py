"""
Razorpay API Client for Indian payment processing
"""
import logging
import hashlib
import hmac
from typing import Optional, Dict, Any

import httpx

from app.config import settings

logger = logging.getLogger(__name__)


class RazorpayClient:
    """
    Razorpay client for subscription billing (India market).
    """

    def __init__(self):
        self.key_id = settings.RAZORPAY_KEY_ID
        self.key_secret = settings.RAZORPAY_KEY_SECRET
        self.base_url = "https://api.razorpay.com/v1"
        self.auth = (self.key_id, self.key_secret)

    async def _request(self, method: str, endpoint: str, data: dict = None) -> dict:
        """Make authenticated request to Razorpay API."""
        url = f"{self.base_url}/{endpoint}"

        async with httpx.AsyncClient() as client:
            kwargs = {"auth": self.auth}

            if method == "GET":
                response = await client.get(url, **kwargs)
            elif method == "POST":
                kwargs["json"] = data
                response = await client.post(url, **kwargs)
            elif method == "PUT":
                kwargs["json"] = data
                response = await client.put(url, **kwargs)
            elif method == "PATCH":
                kwargs["json"] = data
                response = await client.patch(url, **kwargs)
            elif method == "DELETE":
                response = await client.delete(url, **kwargs)
            else:
                raise ValueError(f"Unsupported HTTP method: {method}")

            if response.status_code >= 400:
                logger.error(f"Razorpay API error: {response.text}")
                return {"status": "error", "message": response.text, "status_code": response.status_code}

            if response.text:
                return response.json()
            return {"status": "success"}

    def create_order(
        self,
        plan_id: str,
        amount_cents: int,
        currency: str = "INR",
        receipt: str = None,
        metadata: dict = None,
    ) -> dict:
        """
        Create a Razorpay order for one-time payment.

        Args:
            plan_id: The plan ID
            amount_cents: Amount in smallest currency unit (paise for INR)
            currency: Currency code (INR, USD, etc.)
            receipt: Unique receipt ID
            metadata: Additional metadata

        Returns:
            Order details with order_id
        """
        import asyncio

        async def _create():
            data = {
                "plan_id": plan_id,
                "amount": amount_cents,
                "currency": currency,
                "receipt": receipt or f"receipt_{plan_id}_{amount_cents}",
                "notes": metadata or {},
            }

            try:
                result = await self._request("POST", "orders", data)
                return {
                    "status": "success",
                    "order_id": result.get("id"),
                    "amount": result.get("amount"),
                    "currency": result.get("currency"),
                    "receipt": result.get("receipt"),
                }
            except Exception as e:
                logger.error(f"Error creating Razorpay order: {e}")
                return {"status": "error", "message": str(e)}

        return asyncio.run(_create())

    def verify_payment(
        self,
        order_id: str,
        razorpay_payment_id: str,
        razorpay_signature: str,
    ) -> dict:
        """
        Verify a payment signature.

        Args:
            order_id: The order ID
            razorpay_payment_id: Payment ID from Razorpay
            razorpay_signature: Signature from Razorpay webhook

        Returns:
            Verification result
        """
        # Generate expected signature
        payload = f"{order_id}|{razorpay_payment_id}"
        expected_signature = hmac.new(
            self.key_secret.encode(),
            payload.encode(),
            hashlib.sha256,
        ).hexdigest()

        if razorpay_signature == expected_signature:
            return {"status": "success", "verified": True}
        else:
            return {"status": "error", "verified": False, "message": "Signature mismatch"}

    async def create_subscription(
        self,
        plan_id: str,
        customer_id: str = None,
        total_count: int = 12,
        metadata: dict = None,
    ) -> dict:
        """
        Create a subscription.

        Args:
            plan_id: The Razorpay plan ID
            customer_id: Optional customer ID
            total_count: Number of billing cycles
            metadata: Additional metadata

        Returns:
            Subscription details
        """
        data = {
            "plan_id": plan_id,
            "total_count": total_count,
            "quantity": 1,
            "customer_notify": True,
            "notes": metadata or {},
        }

        if customer_id:
            data["customer_id"] = customer_id

        try:
            result = await self._request("POST", "subscriptions", data)
            return {
                "status": "success",
                "subscription_id": result.get("id"),
                "status": result.get("status"),
                "plan_id": result.get("plan_id"),
            }
        except Exception as e:
            logger.error(f"Error creating subscription: {e}")
            return {"status": "error", "message": str(e)}

    async def cancel_subscription(
        self,
        subscription_id: str,
        cancel_at_cycle_end: bool = True,
    ) -> dict:
        """
        Cancel a subscription.

        Args:
            subscription_id: The subscription ID
            cancel_at_cycle_end: If True, cancel at end of current cycle

        Returns:
            Cancellation result
        """
        if cancel_at_cycle_end:
            data = {"cancel_at_cycle_end": 1}
        else:
            data = {}

        try:
            result = await self._request("POST", f"subscriptions/{subscription_id}/cancel", data)
            return {
                "status": "success",
                "subscription_id": subscription_id,
                "cancelled": True,
                "cancel_at_cycle_end": cancel_at_cycle_end,
            }
        except Exception as e:
            logger.error(f"Error cancelling subscription: {e}")
            return {"status": "error", "message": str(e)}

    async def get_payment_history(self, customer_id: str = None, count: int = 10) -> dict:
        """
        Get payment history for a customer.

        Args:
            customer_id: Optional customer ID to filter by
            count: Number of records to return

        Returns:
            List of payments
        """
        params = {"count": count}

        try:
            result = await self._request("GET", "payments", params=params)
            payments = []

            for item in result.get("items", []):
                payments.append({
                    "payment_id": item.get("id"),
                    "amount": item.get("amount"),
                    "currency": item.get("currency"),
                    "status": item.get("status"),
                    "order_id": item.get("order_id"),
                    "method": item.get("method"),
                    "created_at": item.get("created_at"),
                })

            return {
                "status": "success",
                "payments": payments,
                "count": len(payments),
            }
        except Exception as e:
            logger.error(f"Error getting payment history: {e}")
            return {"status": "error", "message": str(e)}

    async def get_subscription(self, subscription_id: str) -> dict:
        """Get subscription details."""
        try:
            result = await self._request("GET", f"subscriptions/{subscription_id}")
            return {
                "status": "success",
                "subscription_id": result.get("id"),
                "status": result.get("status"),
                "plan_id": result.get("plan_id"),
                "current_count": result.get("current_count"),
                "total_count": result.get("total_count"),
                "ended_at": result.get("ended_at"),
                "cancel_at_cycle_end": result.get("cancel_at_cycle_end"),
            }
        except Exception as e:
            logger.error(f"Error getting subscription: {e}")
            return {"status": "error", "message": str(e)}


razorpay_client = RazorpayClient()
