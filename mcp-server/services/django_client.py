import httpx
from config import DJANGO_API_BASE_URL, DJANGO_API_KEY

HEADERS = {
    "X-API-Key": DJANGO_API_KEY,
    "Content-Type": "application/json"
}

async def get_current_schema():
    """Fetch the current JSON schema from Django"""
    async with httpx.AsyncClient() as client:
        response = await client.get(f"{DJANGO_API_BASE_URL}/schema/current/", headers=HEADERS)
        response.raise_for_status()
        return response.json()

async def get_active_components():
    """Fetch all active components from Django"""
    async with httpx.AsyncClient() as client:
        response = await client.get(f"{DJANGO_API_BASE_URL}/components/", headers=HEADERS)
        response.raise_for_status()
        return response.json()

async def validate_theme_json(json_config: dict):
    """Validate a theme JSON config against the current schema via Django"""
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{DJANGO_API_BASE_URL}/themes/validate/",
            headers=HEADERS,
            json={"json_config": json_config}
        )
        response.raise_for_status()
        return response.json()

async def create_theme(json_config: dict, generation_prompt: str = None, ai_model_used: str = None):
    """Create a new theme record in Django"""
    payload = {"json_config": json_config}
    if generation_prompt:
        payload["generation_prompt"] = generation_prompt
    if ai_model_used:
        payload["ai_model_used"] = ai_model_used

    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{DJANGO_API_BASE_URL}/themes/",
            headers=HEADERS,
            json=payload
        )
        response.raise_for_status()
        return response.json()
