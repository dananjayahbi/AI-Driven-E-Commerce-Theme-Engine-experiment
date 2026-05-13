from fastapi import FastAPI, HTTPException, Header, Depends
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Optional, Any, Dict
import time
import uvicorn

from config import MCP_AGENT_API_KEY, MCP_SERVER_PORT, SCHEMA_CACHE_TTL, MAX_VALIDATION_RETRIES
from services import django_client, validator

app = FastAPI(
    title="AI Theme Engine MCP Server",
    description="MCP Server for AI-Driven E-Commerce Theme Engine",
    version="1.0.0"
)

# --- Schema Cache ---
_schema_cache = {"schema": None, "components": None, "cached_at": 0}


async def get_cached_schema():
    now = time.time()
    if _schema_cache["schema"] is None or (now - _schema_cache["cached_at"]) > SCHEMA_CACHE_TTL:
        result = await django_client.get_current_schema()
        _schema_cache["schema"] = result
        _schema_cache["cached_at"] = now
    return _schema_cache["schema"]


async def get_cached_components():
    now = time.time()
    if _schema_cache["components"] is None or (now - _schema_cache["cached_at"]) > SCHEMA_CACHE_TTL:
        result = await django_client.get_active_components()
        _schema_cache["components"] = result
    return _schema_cache["components"]


# --- Authentication ---
def verify_agent_api_key(x_api_key: str = Header(None)):
    if not MCP_AGENT_API_KEY:  # Skip auth if key not configured (dev mode)
        return True
    if x_api_key != MCP_AGENT_API_KEY:
        raise HTTPException(status_code=401, detail="Invalid API key")
    return True


# --- Request/Response Models ---
class ValidateThemeRequest(BaseModel):
    json_config: Dict[str, Any]


class PushToStagingRequest(BaseModel):
    json_config: Dict[str, Any]
    generation_prompt: Optional[str] = None
    ai_model_used: Optional[str] = None


# --- MCP Tool Endpoints ---

@app.get("/tools/get_schema")
async def get_schema(authenticated: bool = Depends(verify_agent_api_key)):
    """
    MCP Tool: get_schema
    Returns the current JSON schema that AI agents must follow when generating themes.
    AI agents MUST call this at the start of every generation session.
    """
    try:
        schema_data = await get_cached_schema()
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
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Failed to retrieve schema from Django: {str(e)}")


@app.get("/tools/get_component_library")
async def get_component_library(authenticated: bool = Depends(verify_agent_api_key)):
    """
    MCP Tool: get_component_library
    Returns all active UI components available for theme generation.
    """
    try:
        components = await get_cached_components()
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
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Failed to retrieve components from Django: {str(e)}")


@app.post("/tools/validate_theme")
async def validate_theme(
    request: ValidateThemeRequest,
    authenticated: bool = Depends(verify_agent_api_key)
):
    """
    MCP Tool: validate_theme
    Validates a draft theme JSON configuration against the current schema.
    Returns detailed error information for self-correction.
    """
    try:
        # First do a local validation pass
        schema_data = await get_cached_schema()
        schema = schema_data.get("schema", {})
        schema_version = schema_data.get("version", "unknown")

        local_errors = validator.validate_against_schema(request.json_config, schema)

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
                    f"Maximum retries: {MAX_VALIDATION_RETRIES}"
                )
            }

        # Also validate via Django for consistency
        django_result = await django_client.validate_theme_json(request.json_config)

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
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Validation service error: {str(e)}")


@app.post("/tools/push_to_staging")
async def push_to_staging(
    request: PushToStagingRequest,
    authenticated: bool = Depends(verify_agent_api_key)
):
    """
    MCP Tool: push_to_staging
    Submits a validated theme configuration to Django for storage as a draft.
    IMPORTANT: Only call this AFTER validate_theme returns valid=True.
    """
    try:
        # Safety re-validation before submission
        schema_data = await get_cached_schema()
        schema = schema_data.get("schema", {})

        pre_submit_errors = validator.validate_against_schema(request.json_config, schema)
        if pre_submit_errors:
            return JSONResponse(status_code=400, content={
                "tool": "push_to_staging",
                "success": False,
                "error": "Theme configuration failed pre-submission validation. Call validate_theme first.",
                "validation_errors": pre_submit_errors
            })

        # Submit to Django
        result = await django_client.create_theme(
            json_config=request.json_config,
            generation_prompt=request.generation_prompt,
            ai_model_used=request.ai_model_used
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
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Failed to submit theme to Django: {str(e)}")


# --- Health Check ---
@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "AI Theme Engine MCP Server"}


# --- MCP Tool Discovery ---
@app.get("/tools")
async def list_tools(authenticated: bool = Depends(verify_agent_api_key)):
    """Lists all available MCP tools"""
    return {
        "tools": [
            {
                "name": "get_schema",
                "endpoint": "GET /tools/get_schema",
                "description": "Retrieve the current JSON schema for theme validation. Call this FIRST at session start.",
                "input": "none"
            },
            {
                "name": "get_component_library",
                "endpoint": "GET /tools/get_component_library",
                "description": "Retrieve the catalog of all available UI components. Call this SECOND at session start.",
                "input": "none"
            },
            {
                "name": "validate_theme",
                "endpoint": "POST /tools/validate_theme",
                "description": "Validate a draft theme JSON configuration. Call before push_to_staging.",
                "input": {"json_config": "object (required) - the complete theme configuration"}
            },
            {
                "name": "push_to_staging",
                "endpoint": "POST /tools/push_to_staging",
                "description": "Submit a validated theme to Django as a draft. Only call after successful validation.",
                "input": {
                    "json_config": "object (required) - the validated theme configuration",
                    "generation_prompt": "string (optional) - the original natural language prompt",
                    "ai_model_used": "string (optional) - identifier of the AI model"
                }
            }
        ]
    }


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=MCP_SERVER_PORT, reload=True)
