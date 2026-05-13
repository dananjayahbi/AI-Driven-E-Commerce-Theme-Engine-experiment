"""
MCP Tool: push_to_staging
Submits a validated theme configuration to Django for storage as a draft.
IMPORTANT: Only call this AFTER validate_theme returns valid=True.
"""
from typing import Optional
from services import django_client, validator


async def run(
    json_config: dict,
    schema_cache: dict,
    cache_ttl: int,
    generation_prompt: Optional[str] = None,
    ai_model_used: Optional[str] = None,
):
    import time
    now = time.time()
    if schema_cache["schema"] is None or (now - schema_cache["cached_at"]) > cache_ttl:
        result = await django_client.get_current_schema()
        schema_cache["schema"] = result
        schema_cache["cached_at"] = now

    schema = schema_cache["schema"].get("schema", {})
    pre_submit_errors = validator.validate_against_schema(json_config, schema)
    if pre_submit_errors:
        return {
            "tool": "push_to_staging",
            "success": False,
            "error": "Theme configuration failed pre-submission validation. Call validate_theme first.",
            "validation_errors": pre_submit_errors
        }

    result = await django_client.create_theme(
        json_config=json_config,
        generation_prompt=generation_prompt,
        ai_model_used=ai_model_used,
    )

    return {
        "tool": "push_to_staging",
        "success": True,
        "theme_id": str(result.get("id")),
        "theme_name": result.get("name"),
        "status": result.get("status"),
        "preview_url": result.get("preview_url"),
        "created_at": str(result.get("created_at")),
        "instructions": (
            "Theme submitted successfully! The theme is now a draft in Django admin. "
            f"Preview URL: {result.get('preview_url')} - Share this URL with the administrator for review."
        )
    }
