"""
MCP Tool: get_component_library
Returns all active UI components available for theme generation.
"""
from services import django_client


async def run(schema_cache: dict, cache_ttl: int):
    import time
    now = time.time()
    if schema_cache["components"] is None or (now - schema_cache["cached_at"]) > cache_ttl:
        result = await django_client.get_active_components()
        schema_cache["components"] = result
    components = schema_cache["components"]
    return {
        "tool": "get_component_library",
        "count": len(components),
        "components": components,
        "instructions": (
            "These are the ONLY component types you may use in theme configurations. "
            "Each component's type_key is the exact string to use in the 'type' field of a section. "
            "Review each component's props_schema to understand what configuration options are available."
        )
    }
