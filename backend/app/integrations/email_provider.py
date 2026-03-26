from app.config import settings


class EmailProvider:
    """SendGrid email provider."""

    def __init__(self):
        self.api_key = settings.SENDGRID_API_KEY
        self.from_email = settings.SENDGRID_FROM_EMAIL

    async def send_email(
        self,
        to_email: str,
        subject: str,
        html_content: str,
        from_name: str = "MarketMind AI",
    ):
        """Send an email via SendGrid."""
        import httpx
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }
        data = {
            "personalizations": [{"to": [{"email": to_email}]}],
            "from": {"email": self.from_email, "name": from_name},
            "subject": subject,
            "content": [{"type": "text/html", "value": html_content}],
        }
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.sendgrid.com/v3/mail/send",
                headers=headers,
                json=data,
            )
            response.raise_for_status()
            return response.text

    async def send_template_email(
        self,
        to_email: str,
        template_id: str,
        dynamic_data: dict,
    ):
        """Send an email using a SendGrid dynamic template."""
        import httpx
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }
        data = {
            "personalizations": [{"to": [{"email": to_email}], "dynamic_template_data": dynamic_data}],
            "from": {"email": self.from_email},
            "template_id": template_id,
        }
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.sendgrid.com/v3/mail/send",
                headers=headers,
                json=data,
            )
            response.raise_for_status()
            return response.text


email_provider = EmailProvider()
