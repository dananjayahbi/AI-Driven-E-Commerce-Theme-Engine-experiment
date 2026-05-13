"""
MCP stdio server for AI-Driven E-Commerce Theme Engine.

This is the VSCode/Claude MCP integration entry point.
It exposes 4 tools that an AI agent can use to generate and submit themes.

Start Django backend first:
    cd backend && python manage.py runserver

Then this server is launched automatically by VSCode via mcp.json.
"""

import asyncio
import json
import os
import sys
from pathlib import Path

# Ensure the mcp-server directory is in the path
_HERE = Path(__file__).parent
sys.path.insert(0, str(_HERE))

import httpx
from dotenv import load_dotenv
from mcp.server.fastmcp import FastMCP

load_dotenv(dotenv_path=_HERE / ".env")

DJANGO_API_BASE_URL = os.getenv("DJANGO_API_BASE_URL", "http://localhost:8000/api/v1")
DJANGO_API_KEY = os.getenv("DJANGO_API_KEY", "mcp-server-secret-key-change-me")

mcp = FastMCP("theme-engine")

# ---------------------------------------------------------------------------
# Helper – shared async HTTP client
# ---------------------------------------------------------------------------

def _headers() -> dict:
    return {"X-API-Key": DJANGO_API_KEY, "Content-Type": "application/json"}


async def _get(path: str) -> dict:
    async with httpx.AsyncClient(timeout=15) as client:
        resp = await client.get(f"{DJANGO_API_BASE_URL}{path}", headers=_headers())
        resp.raise_for_status()
        return resp.json()


async def _post(path: str, body: dict) -> dict:
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post(
            f"{DJANGO_API_BASE_URL}{path}",
            json=body,
            headers=_headers(),
        )
        resp.raise_for_status()
        return resp.json()


# ---------------------------------------------------------------------------
# MCP Tools
# ---------------------------------------------------------------------------


@mcp.tool()
async def get_schema() -> str:
    """
    Retrieve the current JSON schema that all theme configurations must validate against.
    Call this first before generating any theme JSON.

    Returns the full Draft-7 JSON Schema as a JSON string.
    """
    data = await _get("/schema/current/")
    return json.dumps(data, indent=2)


@mcp.tool()
async def get_component_library() -> str:
    """
    Retrieve the library of all available UI components with their props schemas.
    Use this to understand what components you can place in the theme layout and
    what props each component accepts.

    Returns a JSON array of component definitions.
    """
    data = await _get("/components/")
    return json.dumps(data, indent=2)


@mcp.tool()
async def validate_theme(json_config: dict) -> str:
    """
    Validate a theme JSON configuration against the current schema.
    Always validate before pushing to staging.

    Args:
        json_config: The full theme configuration object to validate.

    Returns a JSON object with:
        - valid (bool): Whether validation passed
        - errors (list): List of validation error objects (empty if valid)
    """
    try:
        data = await _post("/themes/validate/", {"json_config": json_config})
        return json.dumps(data, indent=2)
    except httpx.HTTPStatusError as e:
        try:
            error_body = e.response.json()
        except Exception:
            error_body = {"detail": e.response.text}
        return json.dumps({"valid": False, "errors": [error_body]}, indent=2)


@mcp.tool()
async def push_to_staging(
    json_config: dict,
    generation_prompt: str = "",
    ai_model_used: str = "",
) -> str:
    """
    Submit a validated theme configuration to Django as a new draft theme.
    The theme will be saved with status='draft' and awaits human review in the admin.

    Args:
        json_config: The full, validated theme configuration object.
        generation_prompt: The original prompt that was used to generate this theme.
        ai_model_used: The AI model identifier (e.g. 'claude-sonnet-4-5').

    Returns a JSON object with the created theme's ID and preview URL on success.
    """
    payload: dict = {"json_config": json_config}
    if generation_prompt:
        payload["generation_prompt"] = generation_prompt
    if ai_model_used:
        payload["ai_model_used"] = ai_model_used

    try:
        data = await _post("/themes/", payload)
        return json.dumps(data, indent=2)
    except httpx.HTTPStatusError as e:
        try:
            error_body = e.response.json()
        except Exception:
            error_body = {"detail": e.response.text}
        return json.dumps({"error": "Failed to push theme", "detail": error_body}, indent=2)


@mcp.tool()
async def list_component_categories() -> str:
    """
    Retrieve all component categories defined in the system.
    Use the category slug when pushing a new component to correctly categorise it.

    Returns a JSON array of categories, each with:
        - name: Human-readable category name
        - slug: Use this value in push_component's category_slug argument
        - description: What types of components belong here
        - component_count: How many components are in this category
    """
    data = await _get("/component-categories/")
    return json.dumps(data, indent=2)


@mcp.tool()
async def get_component_structure() -> str:
    """
    Get the structural rules for building a new component so it integrates
    correctly with the Theme Engine's component system.

    Returns a JSON guide describing:
        - Required fields (type_key, display_name, description, props_schema)
        - How props_schema must be structured (JSON Schema Draft-7 for the props object)
        - Naming conventions for type_key
        - How the component will be used in a theme layout
    """
    guide = {
        "overview": (
            "Components are reusable UI sections assembled into theme layouts. "
            "Each component is registered by its type_key and rendered by the "
            "Next.js frontend's ComponentMap."
        ),
        "required_fields": {
            "type_key": (
                "PascalCase unique identifier used in theme layouts. "
                "Examples: 'HeroBanner', 'ProductCarousel', 'TestimonialGrid'. "
                "Must be globally unique — do not reuse existing type_keys."
            ),
            "display_name": "Human-friendly label shown in the Component Management UI.",
            "description": "1-3 sentence description of what this component does and when to use it.",
            "props_schema": (
                "JSON Schema Draft-7 object describing the props this component accepts. "
                "Must have 'type': 'object' at root. "
                "Required props should be listed in 'required'. "
                "Each prop must have a 'type' and optionally a 'description'."
            ),
        },
        "optional_fields": {
            "category_slug": "Slug of a ComponentCategory (use list_component_categories to find slugs).",
            "generation_prompt": "The prompt you used to design this component.",
            "ai_model_used": "Your model identifier, e.g. 'claude-sonnet-4-6'.",
            "preview_image_url": "URL to a screenshot or mockup image of this component.",
        },
        "props_schema_example": {
            "type": "object",
            "properties": {
                "headline": {
                    "type": "string",
                    "description": "Main heading text"
                },
                "subheadline": {
                    "type": "string",
                    "description": "Supporting text below the headline"
                },
                "cta_text": {
                    "type": "string",
                    "description": "Call-to-action button label"
                },
                "cta_url": {
                    "type": "string",
                    "format": "uri-reference",
                    "description": "URL the CTA button links to"
                },
                "image_query": {
                    "type": "string",
                    "description": "Natural language query for the background image (uses Pollinations.ai)"
                },
            },
            "required": ["headline", "cta_text", "cta_url"],
        },
        "naming_conventions": {
            "type_key": "PascalCase, descriptive of the UI section (e.g. 'HeroWithVideo', 'MasonryGallery')",
            "prop_names": "snake_case (e.g. 'show_add_to_cart', 'grid_columns')",
        },
        "lifecycle": (
            "After push_component, the component enters 'staging'. "
            "A human reviews it in Component Management → Staging tab. "
            "They approve it (moves to 'approved'), then expose it (moves to 'exposed'). "
            "Only 'exposed' components appear in the component library used for theme generation."
        ),
        "integration_note": (
            "The Next.js frontend uses a static ComponentMap. "
            "For a new component to render, a developer must implement the React component "
            "in frontend/components/sections/ and register it in ComponentMap.ts. "
            "The push_component tool registers the component's metadata in the database "
            "so it appears in the management UI — the frontend implementation is a separate step."
        ),
    }
    return json.dumps(guide, indent=2)


@mcp.tool()
async def push_component(
    type_key: str,
    display_name: str,
    description: str,
    props_schema: dict,
    category_slug: str = "",
    generation_prompt: str = "",
    ai_model_used: str = "",
    preview_image_url: str = "",
) -> str:
    """
    Push a new UI component definition to the Component Management staging queue.
    The component will appear in Component Management → Staging tab for human review.

    Before calling this:
    1. Call get_component_structure() to understand the required format.
    2. Call list_component_categories() to find the right category_slug.

    Args:
        type_key: Unique PascalCase identifier (e.g. 'HeroWithVideo'). Must not already exist.
        display_name: Human-readable name shown in the UI.
        description: What this component does and when to use it.
        props_schema: JSON Schema Draft-7 describing the component's props object.
        category_slug: Category slug from list_component_categories() (optional).
        generation_prompt: Prompt used to design this component (optional).
        ai_model_used: Your AI model identifier (optional).
        preview_image_url: URL to a preview image/screenshot (optional).

    Returns a JSON object with the created component's metadata on success,
    or an error object on failure.
    """
    payload: dict = {
        "type_key": type_key,
        "display_name": display_name,
        "description": description,
        "props_schema": props_schema,
    }
    if category_slug:
        payload["category_slug"] = category_slug
    if generation_prompt:
        payload["generation_prompt"] = generation_prompt
    if ai_model_used:
        payload["ai_model_used"] = ai_model_used
    if preview_image_url:
        payload["preview_image_url"] = preview_image_url

    try:
        data = await _post("/components-library/", payload)
        return json.dumps({
            "success": True,
            "component": data,
            "next_step": (
                "Component is now in staging. Open Component Management in the Theme Engine "
                "dashboard to review and approve it."
            ),
        }, indent=2)
    except httpx.HTTPStatusError as e:
        try:
            error_body = e.response.json()
        except Exception:
            error_body = {"detail": e.response.text}
        return json.dumps({"error": "Failed to push component", "detail": error_body}, indent=2)


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    mcp.run(transport="stdio")
