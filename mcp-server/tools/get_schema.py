"""
MCP Tool: get_schema
Returns the current JSON schema for theme validation.
AI agents MUST call this at the start of every generation session.
"""
from services import django_client


async def run(schema_cache: dict, cache_ttl: int):
    import time
    now = time.time()
    if schema_cache["schema"] is None or (now - schema_cache["cached_at"]) > cache_ttl:
        result = await django_client.get_current_schema()
        schema_cache["schema"] = result
        schema_cache["cached_at"] = now
    schema_data = schema_cache["schema"]
    return {
        "tool": "get_schema",
        "version": schema_data.get("version"),
        "schema": schema_data.get("schema"),
        "instructions": (
            "This is the JSON Schema your theme configuration must conform to. "
            "Use this schema as your blueprint when generating theme configurations. "
            "Call get_component_library next to see all available components."
        )
    }
