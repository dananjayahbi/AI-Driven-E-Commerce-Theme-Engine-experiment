"""
MCP Tool: validate_theme
Validates a draft theme JSON configuration against the current schema.
Returns detailed error information for AI self-correction.
"""
from services import django_client, validator


async def run(json_config: dict, schema_cache: dict, cache_ttl: int, max_retries: int):
    import time
    now = time.time()
    if schema_cache["schema"] is None or (now - schema_cache["cached_at"]) > cache_ttl:
        result = await django_client.get_current_schema()
        schema_cache["schema"] = result
        schema_cache["cached_at"] = now

    schema_data = schema_cache["schema"]
    schema = schema_data.get("schema", {})
    schema_version = schema_data.get("version", "unknown")

    local_errors = validator.validate_against_schema(json_config, schema)

    if local_errors:
        return {
            "tool": "validate_theme",
            "valid": False,
            "errors": local_errors,
            "schema_version": schema_version,
            "instructions": (
                "Your theme configuration has validation errors. "
                "Read each error's 'path' to locate the field, 'message' to understand the constraint, "
                "and 'received_value' to see what you submitted. "
                "Correct ALL errors and call validate_theme again. "
                f"Maximum retries: {max_retries}"
            )
        }

    django_result = await django_client.validate_theme_json(json_config)

    if django_result.get("valid"):
        return {
            "tool": "validate_theme",
            "valid": True,
            "errors": None,
            "schema_version": schema_version,
            "instructions": "Validation passed! Your theme configuration is valid. You may now call push_to_staging."
        }
    else:
        return {
            "tool": "validate_theme",
            "valid": False,
            "errors": django_result.get("errors", []),
            "schema_version": schema_version,
            "instructions": "Validation failed. Correct the errors and retry."
        }
