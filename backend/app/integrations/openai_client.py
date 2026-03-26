from openai import AsyncOpenAI
from app.config import settings


class OpenAIClient:
    def __init__(self):
        self.client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

    async def generate_text(
        self,
        prompt: str,
        model: str = "gpt-4o",
        temperature: float = 0.7,
        max_tokens: int = 2048,
    ) -> str:
        """Generate text using OpenAI."""
        response = await self.client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": prompt}],
            temperature=temperature,
            max_tokens=max_tokens,
        )
        return response.choices[0].message.content

    async def generate_json(
        self,
        prompt: str,
        response_model: type,
        model: str = "gpt-4o",
    ) -> dict:
        """Generate structured JSON using OpenAI."""
        from openai import OpenAIError
        try:
            response = await self.client.chat.completions.create(
                model=model,
                messages=[
                    {"role": "system", "content": "You must respond with valid JSON only."},
                    {"role": "user", "content": prompt},
                ],
                response_format={"type": "json_object"},
            )
            import json
            content = response.choices[0].message.content
            return json.loads(content)
        except (OpenAIError, json.JSONDecodeError) as e:
            raise ValueError(f"Failed to generate valid JSON: {e}")


openai_client = OpenAIClient()
