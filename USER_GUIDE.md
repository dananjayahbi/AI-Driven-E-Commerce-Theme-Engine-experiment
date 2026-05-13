# AI-Driven E-Commerce Theme Engine — Complete User Guide

> A beginner-friendly reference for installing, running, and using the AI-Driven E-Commerce Theme Engine.

---

## Table of Contents

1. [What Is This System?](#1-what-is-this-system)
2. [System Architecture](#2-system-architecture)
3. [Prerequisites](#3-prerequisites)
4. [Installation & Setup](#4-installation--setup)
5. [Starting the System](#5-starting-the-system)
6. [Using via GitHub Copilot Chat](#6-using-via-github-copilot-chat)
7. [Using via REST API Directly](#7-using-via-rest-api-directly)
8. [Theme JSON Reference](#8-theme-json-reference)
9. [Preview & Publishing Workflow](#9-preview--publishing-workflow)
10. [Troubleshooting](#10-troubleshooting)
11. [Example Themes](#11-example-themes)

---

## 1. What Is This System?

### The Core Idea

The AI-Driven E-Commerce Theme Engine is a system that lets an AI assistant — such as GitHub Copilot or Claude — **automatically design and generate complete e-commerce storefront themes** from a single natural-language prompt.

You write something as simple as:

> "Generate a warm, cozy theme for a specialty coffee shop."

The AI then:
1. Loads the current JSON schema and component library
2. Generates a complete, structured theme configuration (a JSON document)
3. Validates the JSON against the schema
4. Pushes it to the backend as a draft
5. Returns a **live preview URL** so you can see the result in your browser

A human administrator then reviews the preview in the Django admin panel and, if satisfied, publishes the theme to the Theme Store.

### Why It Works This Way

The AI never writes HTML, CSS, JavaScript, or React code. Instead, it writes **structured JSON data** — a description of a theme rather than the theme's implementation. A fixed, human-authored Next.js rendering engine reads that JSON and maps it deterministically to pre-built React components.

This approach solves three major problems:

- **Security** — No AI-generated code ever executes in a browser. All rendering uses reviewed, human-authored components.
- **Scale** — A human designer might produce 2–4 polished templates per week. The AI can generate dozens per hour.
- **Maintainability** — All themes share the same 15 React components. A bug fix in one component immediately benefits every theme that uses it.

### The Big Picture

This system is part of a larger Point-of-Sale and ERP platform. Business owners who already manage inventory and in-person sales through that platform can activate an online store and choose a theme from the Theme Store. The Theme Engine is responsible for filling that store with a large catalog of diverse, high-quality themes across dozens of industries.

---

## 2. System Architecture

### Component Overview

The system consists of three services that run simultaneously:

| Service | Technology | Default Port | Role |
|---|---|---|---|
| **Django Backend** | Django 4.2, SQLite, Django REST Framework | `8000` | Data store, REST API, Admin UI |
| **MCP stdio Server** | Python, FastMCP, httpx | stdio (no port) | Bridges GitHub Copilot/VS Code to Django |
| **Next.js Frontend** | Next.js 14, React, TypeScript | `3000` | Renders themes as live storefront pages |

### ASCII Architecture Diagram

```
  ┌─────────────────────────────────────────────────────────────────┐
  │                        DEVELOPER'S MACHINE                      │
  │                                                                 │
  │   ┌──────────────┐   MCP stdio    ┌─────────────────────────┐  │
  │   │ GitHub        │  ─────────────►│  MCP stdio Server       │  │
  │   │ Copilot Chat  │               │  (mcp_stdio_server.py)  │  │
  │   │ (VS Code)     │◄──────────────│                         │  │
  │   └──────────────┘   Tool results └────────────┬────────────┘  │
  │                                                │               │
  │                                    REST API    │               │
  │                                  X-API-Key     │               │
  │                                                ▼               │
  │   ┌──────────────┐   HTTP GET     ┌─────────────────────────┐  │
  │   │ Admin Browser │  ─────────────►│  Django Backend         │  │
  │   │ (Preview /    │               │  :8000                  │  │
  │   │  Admin Panel) │               │  /api/v1/               │  │
  │   └──────────────┘               │  /admin/                │  │
  │          ▲                       └────────────┬────────────┘  │
  │          │                                    │               │
  │          │          REST API                  │ REST API      │
  │          │                                    ▼               │
  │   ┌──────┴───────────────────────────────────────────────┐    │
  │   │  Next.js Frontend  :3000                              │    │
  │   │  /preview/{uuid}  →  fetches JSON → renders sections │    │
  │   └──────────────────────────────────────────────────────┘    │
  └─────────────────────────────────────────────────────────────────┘
```

### Data Flow (simplified)

```
Admin writes prompt
        │
        ▼
GitHub Copilot (AI Agent)
    ├─► get_schema        ──► Django /api/v1/schema/current/
    ├─► get_component_library ─► Django /api/v1/components/
    ├─► [generates JSON internally]
    ├─► validate_theme    ──► Django /api/v1/themes/validate/
    └─► push_to_staging   ──► Django /api/v1/themes/  (creates draft)
                                        │
                                        │ returns preview URL
                                        ▼
                         http://localhost:3000/preview/{uuid}
                                        │
                                        ▼
                         Next.js fetches theme JSON from Django
                         and renders each section component
```

### Theme Lifecycle

```
AI generates ──► draft ──► (admin reviews) ──► published ──► Theme Store
                      └──────────────────────► archived
```

- **draft** — Newly submitted by AI; awaiting human review
- **published** — Reviewed and approved; visible in the Theme Store
- **archived** — Withdrawn from the Theme Store

---

## 3. Prerequisites

Before installing, make sure the following software is available on your machine.

### Required Software

| Tool | Minimum Version | How to Check | Where to Download |
|---|---|---|---|
| **Python** | 3.10+ (3.12 recommended) | `python --version` | https://python.org |
| **Node.js** | 18+ | `node --version` | https://nodejs.org |
| **npm** | 9+ (comes with Node.js) | `npm --version` | Included with Node.js |
| **Git** | Any recent version | `git --version` | https://git-scm.com |
| **VS Code** | Latest | — | https://code.visualstudio.com |
| **GitHub Copilot** | Chat extension | — | VS Code Marketplace |

### Verifying Your Setup

Run these commands in a terminal to confirm everything is installed:

```bash
python --version
# Expected: Python 3.10.x or higher

node --version
# Expected: v18.x.x or higher

npm --version
# Expected: 9.x.x or higher

git --version
# Expected: git version 2.x.x
```

If any of these fail, install the missing tool before continuing.

### Optional but Recommended

- **VS Code extension: REST Client** (`humao.rest-client`) — lets you send HTTP requests from `.http` files directly inside VS Code
- **Docker Desktop** — if you prefer to run all services in containers (a `docker-compose.yml` is included in the project root)

---

## 4. Installation & Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/your-org/AI-Driven-E-Commerce-Theme-Engine-experiment.git
cd AI-Driven-E-Commerce-Theme-Engine-experiment
```

### Step 2: Set Up the Django Backend

Open a terminal and navigate to the `backend/` folder:

```bash
cd backend
```

**2a. Create and activate a Python virtual environment**

```bash
# Windows
python -m venv .venv
.venv\Scripts\activate

# macOS / Linux
python -m venv .venv
source .venv/bin/activate
```

**2b. Install Python dependencies**

```bash
pip install -r requirements.txt
```

**2c. Configure environment variables**

The backend expects an `.env` file. Copy the example:

```bash
cp .env.example .env
```

Open `.env` in a text editor and set these values:

```env
# A long random string — used by Django for cryptographic signing
SECRET_KEY=replace-this-with-a-long-random-string-at-least-50-chars

# Set to False in production
DEBUG=True

# Hosts allowed to connect
ALLOWED_HOSTS=localhost,127.0.0.1

# API key that the MCP server uses to authenticate with Django
# Must match DJANGO_API_KEY in the MCP server's .env
MCP_SERVER_API_KEY=mcp-server-secret-key-change-me

# Base URL of the Next.js frontend (used to build preview links)
NEXTJS_PREVIEW_BASE_URL=http://localhost:3000

# Allowed origins for browser requests
CORS_ALLOWED_ORIGINS=http://localhost:3000
```

**2d. Run database migrations**

```bash
python manage.py migrate
```

**2e. Seed initial data (schema + all 15 components)**

```bash
python manage.py seed_data
```

This command populates the database with:
- Schema version 1.0.0 (the JSON Schema that all themes must conform to)
- All 15 component definitions (NavigationHeader, HeroBanner, Footer, etc.)

**2f. Create a superuser (admin account)**

```bash
python manage.py createsuperuser
```

Follow the prompts to set a username, email, and password. You will use these credentials to log into the Django admin panel at `http://localhost:8000/admin`.

---

### Step 3: Set Up the MCP stdio Server

Open a **new terminal** (keep the backend terminal open) and navigate to `mcp-server/`:

```bash
cd mcp-server
```

**3a. Create and activate a virtual environment**

```bash
# Windows
python -m venv .venv
.venv\Scripts\activate

# macOS / Linux
python -m venv .venv
source .venv/bin/activate
```

**3b. Install dependencies**

```bash
pip install -r requirements.txt
```

**3c. Configure environment variables**

```bash
cp .env.example .env
```

Edit `.env`:

```env
# Django API base URL — do not change unless you moved Django to another port
DJANGO_API_BASE_URL=http://localhost:8000/api/v1

# Must match MCP_SERVER_API_KEY in backend/.env exactly
DJANGO_API_KEY=mcp-server-secret-key-change-me
```

**Note:** You do not need to start the MCP stdio server manually. VS Code starts it automatically when the workspace is opened (if configured in `.vscode/mcp.json`). See [Section 5](#5-starting-the-system) for details.

---

### Step 4: Set Up the Next.js Frontend

Open a **new terminal** and navigate to `frontend/`:

```bash
cd frontend
```

**4a. Install Node.js dependencies**

```bash
npm install
```

**4b. Configure environment variables**

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
# Django API URL visible to the browser (for client-side fetches)
NEXT_PUBLIC_DJANGO_API_URL=http://localhost:8000

# Server-side API key for Next.js → Django communication
DJANGO_API_KEY=mcp-server-secret-key-change-me

# Image service: "pollinations" (AI-generated) or "unsplash" (stock photos)
IMAGE_SERVICE=pollinations
```

---

## 5. Starting the System

You need **two** manually-started services: Django and Next.js. The MCP stdio server is managed by VS Code automatically.

### Service 1: Django Backend

In the `backend/` directory with your virtual environment active:

```bash
cd backend
python manage.py runserver
```

Expected output:
```
Watching for file changes with StatReloader
Performing system checks...

System check identified no issues (0 silenced).
Django version 4.2.x, using settings 'theme_engine.settings'
Starting development server at http://127.0.0.1:8000/
Quit the server with CTRL-BREAK.
```

**Verify it works:** Open `http://localhost:8000/admin` in a browser. You should see the Django login page.

---

### Service 2: Next.js Frontend

In the `frontend/` directory:

```bash
cd frontend
npm run dev
```

Expected output:
```
▲ Next.js 14.x.x
- Local:        http://localhost:3000
- Environments: .env.local

✓ Ready in 2.1s
```

**Verify it works:** Open `http://localhost:3000` in a browser. You should see the Next.js app.

---

### Service 3: MCP stdio Server (Auto-Managed by VS Code)

The MCP stdio server is configured to start automatically when VS Code opens the workspace. It communicates with VS Code via standard input/output (stdio), not a network port.

To verify it is running: open **GitHub Copilot Chat** in VS Code (`Ctrl+Shift+I` or `Cmd+Shift+I` on Mac) and type:

```
What tools do you have available?
```

Copilot should list:
- `get_schema`
- `get_component_library`
- `validate_theme`
- `push_to_staging`

If it does not list these tools, check the [Troubleshooting](#10-troubleshooting) section.

---

### Quick Status Check

Open three terminals in VS Code (`` Ctrl+` `` → **Split Terminal**) and confirm all services are healthy:

```
Terminal 1 (Django):   http://localhost:8000/admin     → Django login page
Terminal 2 (Next.js):  http://localhost:3000           → Next.js home page
Terminal 3 (MCP):      managed by VS Code              → check Copilot tools list
```

---

## 6. Using via GitHub Copilot Chat

This is the primary intended workflow. GitHub Copilot acts as the AI agent, using the four MCP tools to generate, validate, and submit themes on your behalf.

### Opening the Chat

1. Open VS Code
2. Press `Ctrl+Shift+I` (Windows/Linux) or `Cmd+Shift+I` (Mac) to open Copilot Chat
3. Make sure both Django and Next.js services are running

### Basic Workflow

The AI automatically follows this sequence every time you request a theme:

```
Step 1: get_schema          ← loads the current JSON schema
Step 2: get_component_library ← loads all 15 available components
Step 3: [internally generates the theme JSON]
Step 4: validate_theme      ← checks the JSON against the schema
Step 5: push_to_staging     ← creates a draft in Django
Step 6: returns preview URL ← you open it in a browser
```

You do not need to manage any of these steps. Just write a prompt and let Copilot handle it.

---

### Example Prompts

**Simple prompt (minimal detail):**
```
Generate an e-commerce theme for a coffee shop.
```

**Detailed prompt (better results):**
```
Generate a warm, rustic e-commerce theme for a specialty coffee shop.
Use deep brown and cream colors. Include an announcement bar, navigation,
a hero banner with a cozy coffee shop image, featured products showing
coffee beans and equipment, a brand story section, testimonials from
happy customers, a newsletter signup, and a footer.
```

**Industry-specific prompt:**
```
Create a sleek, dark, premium theme for a high-end electronics retailer.
Emphasize trust and technology. Include trust badges, a product carousel,
and a video embed section showcasing a product demo.
```

**Mood-focused prompt:**
```
Build a bright, minimalist fashion theme for a women's clothing boutique.
Primary color: deep indigo (#6366f1). Keep the layout clean with lots of
white space. Use a hero banner, category grid, featured products, and
a promo banner for seasonal sales.
```

---

### What Copilot Returns

After a successful generation, Copilot Chat will respond with something like:

```
I've generated and submitted the "Warm Coffee House" theme.

Theme ID: a3f82c1d-4b5e-4f7a-9c3d-1e2f8a9b0c1d
Status: draft

Preview URL: http://localhost:3000/preview/a3f82c1d-4b5e-4f7a-9c3d-1e2f8a9b0c1d

Open the preview URL to review the theme. When you are satisfied,
go to http://localhost:8000/admin to publish it.
```

Click the preview URL or copy it into your browser to see the fully rendered theme.

---

### Tips for Better Results

| What you want | How to ask for it |
|---|---|
| More sections | "Include at least 8 sections" |
| Specific colors | "Primary color: #e07b39, background: #fdf6ee" |
| Specific mood | "warm and rustic" / "clean and minimal" / "dark and premium" |
| Required components | "Must include a VideoEmbed section and a ContactForm" |
| Industry context | Be specific: "artisan bakery" not just "food" |

---

### Iterating on a Theme

If you want adjustments, you can ask Copilot to generate a new variation:

```
Generate another version of the coffee shop theme, but this time
make it darker and more upscale. Keep the same section structure
but change the mood to "sophisticated" and use darker browns.
```

Each call creates a new **draft** theme — your previous drafts are preserved in the Django admin.

---

## 7. Using via REST API Directly

You can interact with Django's REST API directly — useful for automation scripts, testing, or integration with other tools.

### Authentication

All API requests require this header:

```
X-API-Key: mcp-server-secret-key-change-me
```

Replace `mcp-server-secret-key-change-me` with the value of `MCP_SERVER_API_KEY` in your `backend/.env` file.

---

### API Base URL

```
http://localhost:8000/api/v1
```

---

### Endpoint Reference

#### GET /api/v1/schema/current/

Returns the current JSON schema.

```bash
curl -s \
  -H "X-API-Key: mcp-server-secret-key-change-me" \
  http://localhost:8000/api/v1/schema/current/ | python -m json.tool
```

**Response:**
```json
{
  "version": "1.0.0",
  "schema": { ... }
}
```

---

#### GET /api/v1/components/

Returns all available UI components with their props schemas.

```bash
curl -s \
  -H "X-API-Key: mcp-server-secret-key-change-me" \
  http://localhost:8000/api/v1/components/ | python -m json.tool
```

**Response:** A JSON array of component definitions, one per component type.

---

#### POST /api/v1/themes/validate/

Validates a theme JSON config against the current schema without saving it.

```bash
curl -s -X POST \
  -H "X-API-Key: mcp-server-secret-key-change-me" \
  -H "Content-Type: application/json" \
  -d '{
    "json_config": {
      "theme_metadata": {
        "name": "Test Theme",
        "industry": "fashion",
        "mood": "modern",
        "global_styles": {
          "primary_color": "#6366f1",
          "font_family": "Inter, sans-serif"
        }
      },
      "layout": {
        "home_page": [
          {
            "type": "NavigationHeader",
            "id": "nav-1",
            "props": { "logo_text": "My Store" }
          }
        ]
      }
    }
  }' \
  http://localhost:8000/api/v1/themes/validate/
```

**Success response:**
```json
{
  "valid": true,
  "errors": []
}
```

**Failure response:**
```json
{
  "valid": false,
  "errors": [
    {
      "path": "theme_metadata.global_styles.primary_color",
      "message": "'#xyz' is not a valid color string",
      "received_value": "#xyz"
    }
  ]
}
```

---

#### POST /api/v1/themes/

Creates a new draft theme. This is the main submission endpoint.

```bash
curl -s -X POST \
  -H "X-API-Key: mcp-server-secret-key-change-me" \
  -H "Content-Type: application/json" \
  -d @test_theme_payload.json \
  http://localhost:8000/api/v1/themes/
```

**Success response (HTTP 201):**
```json
{
  "id": "a3f82c1d-4b5e-4f7a-9c3d-1e2f8a9b0c1d",
  "name": "Test E-Commerce Theme",
  "status": "draft",
  "created_at": "2026-05-08T10:23:00Z",
  "preview_url": "http://localhost:3000/preview/a3f82c1d-4b5e-4f7a-9c3d-1e2f8a9b0c1d"
}
```

---

#### GET /api/v1/themes/

Lists all themes. Optionally filter by status.

```bash
# All themes
curl -s \
  -H "X-API-Key: mcp-server-secret-key-change-me" \
  http://localhost:8000/api/v1/themes/

# Only published themes
curl -s \
  -H "X-API-Key: mcp-server-secret-key-change-me" \
  "http://localhost:8000/api/v1/themes/?status=published"

# Only drafts
curl -s \
  -H "X-API-Key: mcp-server-secret-key-change-me" \
  "http://localhost:8000/api/v1/themes/?status=draft"
```

---

#### GET /api/v1/themes/{uuid}/

Retrieves a single theme by its UUID.

```bash
curl -s \
  -H "X-API-Key: mcp-server-secret-key-change-me" \
  http://localhost:8000/api/v1/themes/a3f82c1d-4b5e-4f7a-9c3d-1e2f8a9b0c1d/
```

---

#### POST /api/v1/themes/{uuid}/publish/

Publishes a draft theme (marks it as `published`).

```bash
curl -s -X POST \
  -H "X-API-Key: mcp-server-secret-key-change-me" \
  http://localhost:8000/api/v1/themes/a3f82c1d-4b5e-4f7a-9c3d-1e2f8a9b0c1d/publish/
```

---

### Using the test_theme_payload.json File

The repository includes a ready-made test payload at the project root:

```bash
# From the project root:
curl -s -X POST \
  -H "X-API-Key: mcp-server-secret-key-change-me" \
  -H "Content-Type: application/json" \
  -d @test_theme_payload.json \
  http://localhost:8000/api/v1/themes/
```

This submits a complete fashion theme called "Test E-Commerce Theme" and returns a preview URL.

---

## 8. Theme JSON Reference

Every theme is a single JSON document. This section explains every field in detail.

### Top-Level Structure

```json
{
  "json_config": {
    "theme_metadata": { ... },
    "layout": {
      "home_page": [ ... ]
    }
  }
}
```

The outer `json_config` key is required when submitting to the API. Inside it, the configuration has two main sections: `theme_metadata` and `layout`.

---

### theme_metadata

Controls the overall visual identity of the theme.

```json
"theme_metadata": {
  "name": "My Coffee Shop",
  "industry": "food_beverage",
  "mood": "warm",
  "global_styles": {
    "primary_color": "#6b3f2a",
    "secondary_color": "#c8a27a",
    "accent_color": "#e07b39",
    "background_color": "#fdf6ee",
    "text_color": "#2c1810",
    "font_family": "Lora, serif",
    "heading_font_family": "Playfair Display, serif",
    "border_radius": "8px"
  }
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | string | Yes | Display name of the theme |
| `industry` | string | Yes | Business category (e.g., `fashion`, `electronics`, `food_beverage`) |
| `mood` | string | Yes | Visual mood descriptor (e.g., `modern`, `warm`, `dark`, `minimal`) |
| `global_styles` | object | Yes | CSS-level style tokens applied site-wide |

#### global_styles Fields

| Field | Type | Description | Example |
|---|---|---|---|
| `primary_color` | hex string | Main brand color | `"#6366f1"` |
| `secondary_color` | hex string | Supporting accent color | `"#8b5cf6"` |
| `accent_color` | hex string | Highlight/CTA color | `"#f59e0b"` |
| `background_color` | hex string | Page background | `"#ffffff"` |
| `text_color` | hex string | Default text color | `"#111827"` |
| `font_family` | CSS font string | Body font stack | `"Inter, sans-serif"` |
| `heading_font_family` | CSS font string | Heading font stack | `"Playfair Display, serif"` |
| `border_radius` | CSS value | Rounding for cards and buttons | `"8px"` |

---

### layout

The `layout` object defines what appears on each page. Currently, `home_page` is the primary page.

```json
"layout": {
  "home_page": [
    { "type": "NavigationHeader", "id": "nav-1", "props": { ... } },
    { "type": "HeroBanner", "id": "hero-1", "props": { ... } },
    { "type": "Footer", "id": "footer-1", "props": { ... } }
  ]
}
```

The `home_page` array is ordered — sections render from top to bottom in the order they appear.

Each section object has:

| Field | Type | Required | Description |
|---|---|---|---|
| `type` | string | Yes | Component type key (must match one of the 15 registered components) |
| `id` | string | Yes | Unique identifier for this section within the theme (e.g., `"nav-1"`) |
| `props` | object | Yes | Component-specific configuration properties |

---

### The 15 Available Components

#### 1. AnnouncementBar

A narrow promotional bar displayed at the very top of the page, above navigation.

```json
{
  "type": "AnnouncementBar",
  "id": "announcement-1",
  "props": {
    "message": "Free shipping on orders over $50!",
    "link_text": "Shop Now",
    "link_url": "/shop"
  }
}
```

| Prop | Type | Description |
|---|---|---|
| `message` | string | The announcement text |
| `link_text` | string | CTA button label |
| `link_url` | string | URL the button links to |

---

#### 2. NavigationHeader

The site's main navigation bar with logo, menu links, search, and cart.

```json
{
  "type": "NavigationHeader",
  "id": "nav-1",
  "props": {
    "logo_text": "My Store",
    "menu_links": [
      {"label": "Home", "url": "/"},
      {"label": "Shop", "url": "/shop"},
      {"label": "About", "url": "/about"}
    ],
    "show_search": true,
    "show_cart": true,
    "sticky": true
  }
}
```

| Prop | Type | Description |
|---|---|---|
| `logo_text` | string | Store name displayed as the logo |
| `menu_links` | array | List of `{label, url}` objects |
| `show_search` | boolean | Whether to show a search icon |
| `show_cart` | boolean | Whether to show the cart icon |
| `sticky` | boolean | Whether the header sticks to the top on scroll |

---

#### 3. HeroBanner

A full-width banner, typically the first major section after the navigation. Supports a background image with overlay.

```json
{
  "type": "HeroBanner",
  "id": "hero-1",
  "props": {
    "headline": "Discover Your Style",
    "subheadline": "Curated collections for the modern individual",
    "cta_text": "Shop Now",
    "cta_url": "/shop",
    "image_query": "elegant fashion store modern minimal bright",
    "text_alignment": "center",
    "overlay_opacity": 0.45,
    "height": "tall"
  }
}
```

| Prop | Type | Description |
|---|---|---|
| `headline` | string | Large primary text |
| `subheadline` | string | Smaller supporting text |
| `cta_text` | string | Call-to-action button label |
| `cta_url` | string | Call-to-action button URL |
| `image_query` | string | Natural language image description (resolved at render time) |
| `text_alignment` | string | `"left"`, `"center"`, or `"right"` |
| `overlay_opacity` | float | Dark overlay opacity 0–1 (0 = no overlay, 1 = fully black) |
| `height` | string | `"short"`, `"medium"`, or `"tall"` |

> **About `image_query`:** This is a natural language description of the desired background image, such as `"cozy coffee shop interior warm lighting"`. The Next.js renderer passes this string to the image service (Pollinations or Unsplash) and gets a real image URL back. You never need to supply an actual image URL.

---

#### 4. FeaturedProducts

A grid of products fetched dynamically from the store's product catalog.

```json
{
  "type": "FeaturedProducts",
  "id": "products-1",
  "props": {
    "title": "Best Sellers",
    "grid_columns": 4,
    "data_source": "best_sellers",
    "max_items": 8,
    "show_add_to_cart": true
  }
}
```

| Prop | Type | Description |
|---|---|---|
| `title` | string | Section heading |
| `grid_columns` | integer | Number of columns (2, 3, or 4) |
| `data_source` | string | What products to show: `"best_sellers"`, `"new_arrivals"`, `"featured"` |
| `max_items` | integer | Maximum number of products displayed |
| `show_add_to_cart` | boolean | Whether to display an "Add to Cart" button |

---

#### 5. CategoryGrid

A grid of category cards that link to product category pages.

```json
{
  "type": "CategoryGrid",
  "id": "categories-1",
  "props": {
    "title": "Browse by Category",
    "categories": [
      {
        "name": "Espresso",
        "url": "/category/espresso",
        "image_query": "espresso coffee beans dark roast"
      },
      {
        "name": "Brewing Equipment",
        "url": "/category/equipment",
        "image_query": "coffee brewing equipment pour over french press"
      }
    ]
  }
}
```

| Prop | Type | Description |
|---|---|---|
| `title` | string | Section heading |
| `categories` | array | List of `{name, url, image_query}` objects |

---

#### 6. ProductCarousel

A horizontally scrollable row of products, ideal for "You May Also Like" or seasonal collections.

```json
{
  "type": "ProductCarousel",
  "id": "carousel-1",
  "props": {
    "title": "New Arrivals",
    "data_source": "new_arrivals",
    "max_items": 10,
    "show_price": true,
    "autoplay": false
  }
}
```

| Prop | Type | Description |
|---|---|---|
| `title` | string | Section heading |
| `data_source` | string | Product source: `"best_sellers"`, `"new_arrivals"`, `"featured"` |
| `max_items` | integer | Number of products in the carousel |
| `show_price` | boolean | Whether to display product prices |
| `autoplay` | boolean | Whether the carousel auto-scrolls |

---

#### 7. TrustBadges

A row or grid of trust signal icons (e.g., "Free Shipping", "Secure Payment").

```json
{
  "type": "TrustBadges",
  "id": "trust-1",
  "props": {
    "badges": [
      {"label": "Free Shipping", "icon": "truck", "description": "On orders over $50"},
      {"label": "Secure Payment", "icon": "lock", "description": "SSL encrypted"},
      {"label": "Easy Returns", "icon": "refresh", "description": "30-day returns"},
      {"label": "Top Rated", "icon": "star", "description": "4.9/5 stars"}
    ],
    "layout": "row"
  }
}
```

| Prop | Type | Description |
|---|---|---|
| `badges` | array | List of `{label, icon, description}` objects |
| `layout` | string | `"row"` (horizontal) or `"grid"` (wrapped) |

Supported icon values: `"truck"`, `"lock"`, `"refresh"`, `"star"`, `"shield"`, `"heart"`, `"check"`

---

#### 8. Testimonials

Displays customer reviews or quotes with optional star ratings.

```json
{
  "type": "Testimonials",
  "id": "testimonials-1",
  "props": {
    "title": "What Our Customers Say",
    "testimonials": [
      {
        "name": "Sarah M.",
        "quote": "The best coffee I have ever ordered online. Fast shipping too!",
        "rating": 5,
        "location": "Portland, OR"
      },
      {
        "name": "James K.",
        "quote": "Incredible quality and beautiful packaging.",
        "rating": 5,
        "location": "Austin, TX"
      }
    ]
  }
}
```

| Prop | Type | Description |
|---|---|---|
| `title` | string | Section heading |
| `testimonials` | array | List of `{name, quote, rating, location}` objects |

---

#### 9. NewsletterSignup

An email capture form for building a mailing list.

```json
{
  "type": "NewsletterSignup",
  "id": "newsletter-1",
  "props": {
    "headline": "Join Our Coffee Community",
    "subtext": "Get exclusive deals, brewing tips, and new arrival notifications.",
    "button_text": "Subscribe",
    "placeholder_text": "Enter your email address",
    "background_color": "#3b1f0f"
  }
}
```

| Prop | Type | Description |
|---|---|---|
| `headline` | string | Form section heading |
| `subtext` | string | Supporting description |
| `button_text` | string | Submit button label |
| `placeholder_text` | string | Input field placeholder |
| `background_color` | hex string | Background color for the section |

---

#### 10. PromoBanner

A full-width promotional section with a headline, description, and CTA — ideal for seasonal sales.

```json
{
  "type": "PromoBanner",
  "id": "promo-1",
  "props": {
    "headline": "Summer Sale — Up to 40% Off",
    "description": "Limited time offer on all single-origin beans.",
    "cta_text": "Shop the Sale",
    "cta_url": "/sale",
    "image_query": "summer coffee sale bright promotional banner",
    "background_color": "#e07b39"
  }
}
```

| Prop | Type | Description |
|---|---|---|
| `headline` | string | Large promo text |
| `description` | string | Supporting text |
| `cta_text` | string | Button label |
| `cta_url` | string | Button destination URL |
| `image_query` | string | Optional background image description |
| `background_color` | hex string | Solid background color (used if no image) |

---

#### 11. BrandStory

A rich narrative section combining text and imagery, used to tell the brand's origin story or values.

```json
{
  "type": "BrandStory",
  "id": "story-1",
  "props": {
    "headline": "Our Story",
    "body": "We started in a small roastery in Portland with a simple belief: great coffee changes your morning, and a great morning changes your day. Every bean we source is traceable, ethically grown, and roasted in small batches.",
    "image_query": "small batch coffee roastery artisan portland warm",
    "image_position": "right",
    "cta_text": "Learn More",
    "cta_url": "/about"
  }
}
```

| Prop | Type | Description |
|---|---|---|
| `headline` | string | Section heading |
| `body` | string | Narrative text (1–4 paragraphs) |
| `image_query` | string | Image description for the side image |
| `image_position` | string | `"left"` or `"right"` |
| `cta_text` | string | Optional CTA button label |
| `cta_url` | string | Optional CTA URL |

---

#### 12. VideoEmbed

Embeds a YouTube or Vimeo video.

```json
{
  "type": "VideoEmbed",
  "id": "video-1",
  "props": {
    "title": "Watch How We Roast",
    "video_url": "https://www.youtube.com/watch?v=example",
    "caption": "A behind-the-scenes look at our small-batch roasting process.",
    "autoplay": false,
    "muted": true
  }
}
```

| Prop | Type | Description |
|---|---|---|
| `title` | string | Section heading above the video |
| `video_url` | string | Full YouTube or Vimeo URL |
| `caption` | string | Text displayed below the video |
| `autoplay` | boolean | Whether to autoplay the video |
| `muted` | boolean | Whether the video starts muted |

---

#### 13. ContentBlock

A two-column layout combining a text block with an image — flexible for any informational section.

```json
{
  "type": "ContentBlock",
  "id": "content-1",
  "props": {
    "headline": "Freshness Guaranteed",
    "body": "All orders are roasted within 48 hours of shipping. We never sell stale coffee.",
    "image_query": "fresh roasted coffee beans close up macro",
    "image_position": "left",
    "background_color": "#f9f5f0"
  }
}
```

| Prop | Type | Description |
|---|---|---|
| `headline` | string | Block heading |
| `body` | string | Supporting text |
| `image_query` | string | Image description |
| `image_position` | string | `"left"` or `"right"` |
| `background_color` | hex string | Section background color |

---

#### 14. ContactForm

A configurable inquiry or contact form.

```json
{
  "type": "ContactForm",
  "id": "contact-1",
  "props": {
    "title": "Get in Touch",
    "description": "Have a question about our coffee? We would love to hear from you.",
    "fields": ["name", "email", "message"],
    "submit_button_text": "Send Message",
    "success_message": "Thank you! We will be in touch within 24 hours."
  }
}
```

| Prop | Type | Description |
|---|---|---|
| `title` | string | Form section heading |
| `description` | string | Introductory text above the form |
| `fields` | array | List of fields to include: `"name"`, `"email"`, `"phone"`, `"message"`, `"subject"` |
| `submit_button_text` | string | Submit button label |
| `success_message` | string | Message shown after successful submission |

---

#### 15. Footer

The page footer with multi-column link navigation, copyright text, and social media icons.

```json
{
  "type": "Footer",
  "id": "footer-1",
  "props": {
    "columns": [
      {
        "heading": "Shop",
        "links": [
          {"label": "New Arrivals", "url": "/new"},
          {"label": "Best Sellers", "url": "/best-sellers"},
          {"label": "Sale", "url": "/sale"}
        ]
      },
      {
        "heading": "Company",
        "links": [
          {"label": "About Us", "url": "/about"},
          {"label": "Our Story", "url": "/story"},
          {"label": "Contact", "url": "/contact"}
        ]
      },
      {
        "heading": "Help",
        "links": [
          {"label": "FAQ", "url": "/faq"},
          {"label": "Shipping", "url": "/shipping"},
          {"label": "Returns", "url": "/returns"}
        ]
      }
    ],
    "copyright_text": "2026 My Coffee Shop. All rights reserved.",
    "show_social_icons": true,
    "social_platforms": ["instagram", "facebook", "twitter", "youtube"]
  }
}
```

| Prop | Type | Description |
|---|---|---|
| `columns` | array | List of `{heading, links[]}` column objects |
| `copyright_text` | string | Copyright notice at the bottom |
| `show_social_icons` | boolean | Whether to display social media icons |
| `social_platforms` | array | Platforms to show: `"instagram"`, `"facebook"`, `"twitter"`, `"youtube"`, `"tiktok"`, `"pinterest"` |

---

## 9. Preview & Publishing Workflow

### Step 1: Generate or Submit a Theme

**Via Copilot Chat:** Follow the prompts in [Section 6](#6-using-via-github-copilot-chat). Copilot returns the preview URL directly.

**Via REST API:** POST to `/api/v1/themes/` and note the `preview_url` in the response.

**Via Django Admin:** Log into `http://localhost:8000/admin` → Themes → Add Theme → paste the `json_config` JSON.

---

### Step 2: Open the Preview

The preview URL looks like:

```
http://localhost:3000/preview/a3f82c1d-4b5e-4f7a-9c3d-1e2f8a9b0c1d
```

Open it in your browser. You will see:

- A **preview banner** at the top identifying the theme name and draft status
- The fully rendered storefront with all sections in order
- Background images loaded from the image service based on `image_query` strings
- All global styles (colors, fonts) applied via CSS custom properties

> **Note:** The first load may be slightly slow as image queries are resolved. Subsequent loads are faster.

---

### Step 3: Review the Theme

Look for these things when reviewing:

- [ ] Does the overall color scheme match the intended mood?
- [ ] Is the section order logical? (typically: announcement → nav → hero → products → social proof → footer)
- [ ] Do the images feel appropriate for the industry?
- [ ] Is the copy (headlines, body text) appropriate and coherent?
- [ ] Does the footer have the right link categories?

---

### Step 4: Publish or Archive

**To publish from Django Admin:**

1. Go to `http://localhost:8000/admin`
2. Click **Themes**
3. Find the draft theme (filter by Status = draft)
4. Check the checkbox next to the theme
5. In the **Action** dropdown, select **Publish selected themes**
6. Click **Go**

The theme's status changes to `published` and it becomes visible in the Theme Store API.

**To publish via REST API:**

```bash
curl -s -X POST \
  -H "X-API-Key: mcp-server-secret-key-change-me" \
  http://localhost:8000/api/v1/themes/{uuid}/publish/
```

**To archive a theme:**

1. In Django Admin → Themes → open the theme
2. Change the Status field to `archived`
3. Save

Archived themes are removed from the published listing but are never deleted.

---

### Step 5: Verify the Published Theme

```bash
curl -s \
  -H "X-API-Key: mcp-server-secret-key-change-me" \
  "http://localhost:8000/api/v1/themes/?status=published"
```

The response will include your newly published theme.

---

## 10. Troubleshooting

### MCP Tools Not Appearing in Copilot Chat

**Symptom:** Copilot Chat does not list `get_schema`, `get_component_library`, etc.

**Causes and fixes:**

1. **Django is not running.** Start it: `cd backend && python manage.py runserver`
2. **MCP server not configured in VS Code.** Check that `.vscode/mcp.json` exists and points to `mcp_stdio_server.py`. Re-open the VS Code workspace after adding it.
3. **Wrong virtual environment.** Make sure the MCP server's `.venv` is activated and `mcp` package is installed: `pip install -r mcp-server/requirements.txt`
4. **Environment variable missing.** Confirm `mcp-server/.env` exists and `DJANGO_API_KEY` matches `backend/.env`'s `MCP_SERVER_API_KEY`.

---

### Django API Returns 401 Unauthorized

**Symptom:** API calls return `{"detail": "Invalid or missing API key"}`

**Fix:** Verify your `X-API-Key` header value matches `MCP_SERVER_API_KEY` in `backend/.env` exactly (including case and any trailing spaces).

```bash
# Check the current key
grep MCP_SERVER_API_KEY backend/.env
```

---

### validate_theme Returns Errors

**Symptom:** The AI or your manual submission fails validation.

**Common errors and fixes:**

| Error message | Likely cause | Fix |
|---|---|---|
| `'json_config' is required` | Outer wrapper missing | Wrap your config: `{"json_config": { ... }}` |
| `'type' is a required property` | A section is missing its `type` field | Add `"type": "ComponentName"` to each section |
| `'id' is a required property` | A section is missing its `id` field | Add a unique `"id": "section-1"` to each section |
| `Additional properties not allowed` | An unknown prop was included | Remove props not in the component's schema |
| `No current schema version found` | `seed_data` was not run | Run `python manage.py seed_data` |

---

### Preview Page Shows "Theme Not Found"

**Symptom:** Opening the preview URL shows a 404 or "Theme Not Found" page.

**Fix:**
1. Confirm Django is running on port 8000
2. Confirm the UUID in the URL matches an existing theme: `curl -H "X-API-Key: ..." http://localhost:8000/api/v1/themes/{uuid}/`
3. Confirm Next.js can reach Django: check `NEXT_PUBLIC_DJANGO_API_URL` in `frontend/.env.local`

---

### Images Not Loading in Preview

**Symptom:** Preview sections show grey placeholders instead of images.

**Causes and fixes:**

1. **Pollinations API rate limit.** Wait a moment and refresh. Pollinations is free but rate-limited.
2. **Bad `image_query` string.** Make it more specific: `"coffee shop interior warm cozy lighting"` instead of `"coffee"`.
3. **`IMAGE_SERVICE` misconfigured.** Check `frontend/.env.local`: should be `pollinations` or `unsplash`.
4. **Network firewall.** If behind a corporate proxy, the image service URL may be blocked. Try switching to `unsplash`.

---

### Port Already in Use

**Symptom:** `Error: listen EADDRINUSE :::3000` or `Error: That port is already in use`

**Fix:**

```bash
# Find what is using port 3000
netstat -ano | findstr :3000      # Windows
lsof -i :3000                     # macOS/Linux

# Kill it (replace PID with the actual process ID)
taskkill /PID <PID> /F            # Windows
kill -9 <PID>                     # macOS/Linux
```

Or start the services on different ports:

```bash
# Next.js on port 3001
npm run dev -- -p 3001

# Django on port 8001
python manage.py runserver 8001
```

Remember to update `NEXTJS_PREVIEW_BASE_URL` in `backend/.env` if you change the Next.js port.

---

### Database Migration Errors

**Symptom:** `python manage.py migrate` fails with table-related errors.

**Fix:**

```bash
cd backend
# Delete the SQLite database and re-run
rm db.sqlite3
python manage.py migrate
python manage.py seed_data
python manage.py createsuperuser
```

> **Warning:** This deletes all stored themes. Only do this during initial setup.

---

### "No module named 'mcp'" Error

**Symptom:** The MCP server fails to start with an import error.

**Fix:** The MCP server must be run inside its own virtual environment with dependencies installed:

```bash
cd mcp-server
python -m venv .venv
.venv\Scripts\activate      # Windows
source .venv/bin/activate   # macOS/Linux
pip install -r requirements.txt
```

---

## 11. Example Themes

These three complete theme configurations demonstrate the system's range across different industries and moods. Each can be submitted directly to the API or used as a reference for writing AI prompts.

---

### Example 1: Fashion Boutique — Modern & Minimal

**Prompt used:**
```
Create a modern, clean fashion theme for a women's clothing boutique.
Primary color: deep indigo. White background. Include trust badges and a
promo banner for a seasonal sale.
```

**Full JSON:**

```json
{
  "json_config": {
    "theme_metadata": {
      "name": "Indigo Boutique",
      "industry": "fashion",
      "mood": "modern",
      "global_styles": {
        "primary_color": "#4338ca",
        "secondary_color": "#6366f1",
        "accent_color": "#f59e0b",
        "background_color": "#ffffff",
        "text_color": "#111827",
        "font_family": "Inter, sans-serif",
        "heading_font_family": "Playfair Display, serif",
        "border_radius": "4px"
      }
    },
    "layout": {
      "home_page": [
        {
          "type": "AnnouncementBar",
          "id": "announcement-1",
          "props": {
            "message": "New Spring Collection — Now Available",
            "link_text": "Explore",
            "link_url": "/new-arrivals"
          }
        },
        {
          "type": "NavigationHeader",
          "id": "nav-1",
          "props": {
            "logo_text": "Indigo Boutique",
            "menu_links": [
              {"label": "New In", "url": "/new-arrivals"},
              {"label": "Dresses", "url": "/category/dresses"},
              {"label": "Tops", "url": "/category/tops"},
              {"label": "Sale", "url": "/sale"},
              {"label": "About", "url": "/about"}
            ],
            "show_search": true,
            "show_cart": true,
            "sticky": true
          }
        },
        {
          "type": "HeroBanner",
          "id": "hero-1",
          "props": {
            "headline": "Spring Collection 2026",
            "subheadline": "Effortless style for the modern woman",
            "cta_text": "Shop Now",
            "cta_url": "/new-arrivals",
            "image_query": "women fashion spring collection light airy white editorial photoshoot",
            "text_alignment": "left",
            "overlay_opacity": 0.35,
            "height": "tall"
          }
        },
        {
          "type": "CategoryGrid",
          "id": "categories-1",
          "props": {
            "title": "Shop by Category",
            "categories": [
              {
                "name": "Dresses",
                "url": "/category/dresses",
                "image_query": "women summer dress floral minimal white background"
              },
              {
                "name": "Tops",
                "url": "/category/tops",
                "image_query": "women silk blouse minimal fashion studio"
              },
              {
                "name": "Accessories",
                "url": "/category/accessories",
                "image_query": "women accessories jewelry minimal white background"
              },
              {
                "name": "Outerwear",
                "url": "/category/outerwear",
                "image_query": "women coat trench minimal editorial spring"
              }
            ]
          }
        },
        {
          "type": "FeaturedProducts",
          "id": "featured-1",
          "props": {
            "title": "Best Sellers",
            "grid_columns": 4,
            "data_source": "best_sellers",
            "max_items": 8,
            "show_add_to_cart": true
          }
        },
        {
          "type": "PromoBanner",
          "id": "promo-1",
          "props": {
            "headline": "Summer Sale — Up to 50% Off",
            "description": "Limited time offer on last season's essentials.",
            "cta_text": "Shop the Sale",
            "cta_url": "/sale",
            "image_query": "fashion sale promotion summer pastel minimal",
            "background_color": "#4338ca"
          }
        },
        {
          "type": "TrustBadges",
          "id": "trust-1",
          "props": {
            "badges": [
              {"label": "Free Shipping", "icon": "truck", "description": "On orders over $75"},
              {"label": "Secure Checkout", "icon": "lock", "description": "256-bit SSL"},
              {"label": "Easy Returns", "icon": "refresh", "description": "Free 30-day returns"},
              {"label": "Ethically Made", "icon": "heart", "description": "Sustainable fashion"}
            ],
            "layout": "row"
          }
        },
        {
          "type": "Testimonials",
          "id": "testimonials-1",
          "props": {
            "title": "Loved by Our Customers",
            "testimonials": [
              {
                "name": "Emma L.",
                "quote": "The quality is outstanding. My Indigo Boutique dress gets compliments every time I wear it.",
                "rating": 5,
                "location": "London, UK"
              },
              {
                "name": "Sophie R.",
                "quote": "Fast delivery, beautiful packaging, and the clothes fit perfectly. My new favourite store.",
                "rating": 5,
                "location": "New York, NY"
              },
              {
                "name": "Aria T.",
                "quote": "Finally a brand that makes elevated basics. I have ordered three times this month.",
                "rating": 5,
                "location": "Paris, France"
              }
            ]
          }
        },
        {
          "type": "NewsletterSignup",
          "id": "newsletter-1",
          "props": {
            "headline": "Join the Indigo Circle",
            "subtext": "Be first to know about new arrivals, exclusive offers, and styling tips.",
            "button_text": "Subscribe",
            "placeholder_text": "Your email address",
            "background_color": "#f5f3ff"
          }
        },
        {
          "type": "Footer",
          "id": "footer-1",
          "props": {
            "columns": [
              {
                "heading": "Shop",
                "links": [
                  {"label": "New In", "url": "/new-arrivals"},
                  {"label": "Dresses", "url": "/category/dresses"},
                  {"label": "Tops", "url": "/category/tops"},
                  {"label": "Sale", "url": "/sale"}
                ]
              },
              {
                "heading": "Company",
                "links": [
                  {"label": "About Us", "url": "/about"},
                  {"label": "Sustainability", "url": "/sustainability"},
                  {"label": "Press", "url": "/press"}
                ]
              },
              {
                "heading": "Help",
                "links": [
                  {"label": "FAQ", "url": "/faq"},
                  {"label": "Shipping", "url": "/shipping"},
                  {"label": "Returns", "url": "/returns"},
                  {"label": "Size Guide", "url": "/size-guide"}
                ]
              }
            ],
            "copyright_text": "2026 Indigo Boutique. All rights reserved.",
            "show_social_icons": true,
            "social_platforms": ["instagram", "pinterest", "tiktok"]
          }
        }
      ]
    }
  }
}
```

---

### Example 2: Electronics Retailer — Dark & Premium

**Prompt used:**
```
Create a dark, sleek, premium theme for a high-end consumer electronics
retailer. Emphasize trust, technology, and performance. Use charcoal and
electric blue. Include a video embed and a product carousel.
```

**Full JSON:**

```json
{
  "json_config": {
    "theme_metadata": {
      "name": "TechVault Premium",
      "industry": "electronics",
      "mood": "dark",
      "global_styles": {
        "primary_color": "#3b82f6",
        "secondary_color": "#1d4ed8",
        "accent_color": "#60a5fa",
        "background_color": "#0f172a",
        "text_color": "#f1f5f9",
        "font_family": "Inter, sans-serif",
        "heading_font_family": "Inter, sans-serif",
        "border_radius": "6px"
      }
    },
    "layout": {
      "home_page": [
        {
          "type": "AnnouncementBar",
          "id": "announcement-1",
          "props": {
            "message": "Free express delivery on all orders this week",
            "link_text": "Order Now",
            "link_url": "/shop"
          }
        },
        {
          "type": "NavigationHeader",
          "id": "nav-1",
          "props": {
            "logo_text": "TechVault",
            "menu_links": [
              {"label": "Laptops", "url": "/category/laptops"},
              {"label": "Phones", "url": "/category/phones"},
              {"label": "Audio", "url": "/category/audio"},
              {"label": "Accessories", "url": "/category/accessories"},
              {"label": "Deals", "url": "/deals"}
            ],
            "show_search": true,
            "show_cart": true,
            "sticky": true
          }
        },
        {
          "type": "HeroBanner",
          "id": "hero-1",
          "props": {
            "headline": "Performance Without Compromise",
            "subheadline": "The latest in consumer technology, curated for professionals.",
            "cta_text": "Explore Collection",
            "cta_url": "/shop",
            "image_query": "premium electronics dark studio lighting laptop phone sleek minimal",
            "text_alignment": "left",
            "overlay_opacity": 0.55,
            "height": "tall"
          }
        },
        {
          "type": "FeaturedProducts",
          "id": "featured-1",
          "props": {
            "title": "Top Picks This Month",
            "grid_columns": 3,
            "data_source": "featured",
            "max_items": 6,
            "show_add_to_cart": true
          }
        },
        {
          "type": "TrustBadges",
          "id": "trust-1",
          "props": {
            "badges": [
              {"label": "Genuine Products", "icon": "shield", "description": "100% authentic, always"},
              {"label": "Secure Payment", "icon": "lock", "description": "Bank-grade security"},
              {"label": "Free Returns", "icon": "refresh", "description": "No-questions returns"},
              {"label": "Expert Support", "icon": "star", "description": "24/7 tech support"}
            ],
            "layout": "row"
          }
        },
        {
          "type": "VideoEmbed",
          "id": "video-1",
          "props": {
            "title": "See It in Action",
            "video_url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "caption": "Watch our latest flagship laptop handle everything you throw at it.",
            "autoplay": false,
            "muted": true
          }
        },
        {
          "type": "ProductCarousel",
          "id": "carousel-1",
          "props": {
            "title": "New Arrivals",
            "data_source": "new_arrivals",
            "max_items": 12,
            "show_price": true,
            "autoplay": false
          }
        },
        {
          "type": "ContentBlock",
          "id": "content-1",
          "props": {
            "headline": "Built for Builders",
            "body": "We stock only the highest-rated hardware from the world's leading manufacturers. Every product is tested by our team before it reaches our shelves. If it is not fast, reliable, and worth every penny, it does not make the cut.",
            "image_query": "computer hardware circuit board close up premium dark background",
            "image_position": "right",
            "background_color": "#1e293b"
          }
        },
        {
          "type": "Testimonials",
          "id": "testimonials-1",
          "props": {
            "title": "What Professionals Say",
            "testimonials": [
              {
                "name": "Marcus D.",
                "quote": "TechVault is the only place I trust for my studio setup. The quality is consistently excellent.",
                "rating": 5,
                "location": "Berlin, Germany"
              },
              {
                "name": "Priya N.",
                "quote": "Fast shipping, genuine products, and customer support that actually helps. Rare combination.",
                "rating": 5,
                "location": "Singapore"
              }
            ]
          }
        },
        {
          "type": "NewsletterSignup",
          "id": "newsletter-1",
          "props": {
            "headline": "Stay Ahead of the Curve",
            "subtext": "Get early access to new products and exclusive member pricing.",
            "button_text": "Join Now",
            "placeholder_text": "your@email.com",
            "background_color": "#1e3a8a"
          }
        },
        {
          "type": "Footer",
          "id": "footer-1",
          "props": {
            "columns": [
              {
                "heading": "Products",
                "links": [
                  {"label": "Laptops", "url": "/category/laptops"},
                  {"label": "Phones", "url": "/category/phones"},
                  {"label": "Audio", "url": "/category/audio"},
                  {"label": "Accessories", "url": "/category/accessories"}
                ]
              },
              {
                "heading": "Support",
                "links": [
                  {"label": "Tech Support", "url": "/support"},
                  {"label": "Warranty", "url": "/warranty"},
                  {"label": "Repairs", "url": "/repairs"},
                  {"label": "FAQ", "url": "/faq"}
                ]
              },
              {
                "heading": "Company",
                "links": [
                  {"label": "About", "url": "/about"},
                  {"label": "Careers", "url": "/careers"},
                  {"label": "Blog", "url": "/blog"},
                  {"label": "Contact", "url": "/contact"}
                ]
              }
            ],
            "copyright_text": "2026 TechVault. All rights reserved.",
            "show_social_icons": true,
            "social_platforms": ["twitter", "youtube", "instagram"]
          }
        }
      ]
    }
  }
}
```

---

### Example 3: Specialty Coffee Shop — Warm & Rustic

**Prompt used:**
```
Generate a warm, artisan theme for a specialty coffee shop. Deep brown and
cream palette. Tell the brand story. Include a menu section (as a content block),
testimonials, and a contact form.
```

**Full JSON:**

```json
{
  "json_config": {
    "theme_metadata": {
      "name": "The Daily Grind",
      "industry": "food_beverage",
      "mood": "warm",
      "global_styles": {
        "primary_color": "#6b3f2a",
        "secondary_color": "#c8a27a",
        "accent_color": "#e07b39",
        "background_color": "#fdf6ee",
        "text_color": "#2c1810",
        "font_family": "Lora, serif",
        "heading_font_family": "Playfair Display, serif",
        "border_radius": "8px"
      }
    },
    "layout": {
      "home_page": [
        {
          "type": "AnnouncementBar",
          "id": "announcement-1",
          "props": {
            "message": "Now roasting single-origin Ethiopian Yirgacheffe — order while stocks last",
            "link_text": "Shop Coffee",
            "link_url": "/shop"
          }
        },
        {
          "type": "NavigationHeader",
          "id": "nav-1",
          "props": {
            "logo_text": "The Daily Grind",
            "menu_links": [
              {"label": "Home", "url": "/"},
              {"label": "Shop Coffee", "url": "/shop"},
              {"label": "Our Story", "url": "/story"},
              {"label": "Brewing Guides", "url": "/guides"},
              {"label": "Contact", "url": "/contact"}
            ],
            "show_search": true,
            "show_cart": true,
            "sticky": true
          }
        },
        {
          "type": "HeroBanner",
          "id": "hero-1",
          "props": {
            "headline": "Coffee Worth Waking Up For",
            "subheadline": "Single-origin, small-batch roasted, shipped within 48 hours of roasting.",
            "cta_text": "Shop Fresh Coffee",
            "cta_url": "/shop",
            "image_query": "specialty coffee shop interior warm morning light cozy wooden tables",
            "text_alignment": "center",
            "overlay_opacity": 0.5,
            "height": "tall"
          }
        },
        {
          "type": "FeaturedProducts",
          "id": "featured-1",
          "props": {
            "title": "Our Best Sellers",
            "grid_columns": 3,
            "data_source": "best_sellers",
            "max_items": 6,
            "show_add_to_cart": true
          }
        },
        {
          "type": "BrandStory",
          "id": "story-1",
          "props": {
            "headline": "From Seed to Cup",
            "body": "We started The Daily Grind in a tiny garage in Portland, Oregon, with a hand-me-down roaster and a deep conviction that coffee should taste like the place it came from. Today we source directly from fifty-two farms across Ethiopia, Colombia, Guatemala, and Rwanda. Every lot is traceable to the specific farm, the harvest season, and the farmer's family name. We roast in small batches twice a week, and we ship within 48 hours of roasting. Not because it is a marketing point — because stale coffee is a broken promise.",
            "image_query": "artisan coffee roastery small batch portland warm industrial",
            "image_position": "right",
            "cta_text": "Read Our Full Story",
            "cta_url": "/story"
          }
        },
        {
          "type": "ContentBlock",
          "id": "menu-1",
          "props": {
            "headline": "This Month's Offerings",
            "body": "Ethiopian Yirgacheffe — Light roast, floral and citrus notes, $18/250g\nColombian Huila — Medium roast, caramel and hazelnut, $16/250g\nGuatemalan Huehuetenango — Dark roast, dark chocolate and molasses, $17/250g\nRwandan Nyamasheke — Medium-light, red berry and jasmine, $19/250g",
            "image_query": "coffee menu chalkboard cafe artisan flat lay beans espresso",
            "image_position": "left",
            "background_color": "#f5e6d3"
          }
        },
        {
          "type": "TrustBadges",
          "id": "trust-1",
          "props": {
            "badges": [
              {"label": "Roasted Fresh", "icon": "star", "description": "Within 48h of shipping"},
              {"label": "Direct Trade", "icon": "heart", "description": "We know every farmer"},
              {"label": "Free Shipping", "icon": "truck", "description": "On orders over $35"},
              {"label": "Satisfaction Guarantee", "icon": "shield", "description": "Love it or return it"}
            ],
            "layout": "row"
          }
        },
        {
          "type": "Testimonials",
          "id": "testimonials-1",
          "props": {
            "title": "From Our Community",
            "testimonials": [
              {
                "name": "Rachel K.",
                "quote": "The Yirgacheffe from The Daily Grind completely changed how I think about light roast coffee. I am never going back.",
                "rating": 5,
                "location": "Seattle, WA"
              },
              {
                "name": "Tom B.",
                "quote": "I have been a subscriber for eight months. The quality never dips and the freshness is genuinely noticeable.",
                "rating": 5,
                "location": "Chicago, IL"
              },
              {
                "name": "Nadia F.",
                "quote": "The subscription box is perfect. New origins every month, always excellent, always arrives fast.",
                "rating": 5,
                "location": "Brooklyn, NY"
              }
            ]
          }
        },
        {
          "type": "NewsletterSignup",
          "id": "newsletter-1",
          "props": {
            "headline": "Join the Roaster's List",
            "subtext": "Monthly brewing guides, new origin announcements, and subscriber-only discounts.",
            "button_text": "Sign Me Up",
            "placeholder_text": "your@email.com",
            "background_color": "#6b3f2a"
          }
        },
        {
          "type": "ContactForm",
          "id": "contact-1",
          "props": {
            "title": "Questions? We Love Those.",
            "description": "Whether it is about sourcing, brewing, wholesale orders, or just coffee chat — reach out. We read every message.",
            "fields": ["name", "email", "subject", "message"],
            "submit_button_text": "Send Message",
            "success_message": "Got it! We will get back to you within one business day."
          }
        },
        {
          "type": "Footer",
          "id": "footer-1",
          "props": {
            "columns": [
              {
                "heading": "Shop",
                "links": [
                  {"label": "All Coffee", "url": "/shop"},
                  {"label": "Light Roasts", "url": "/category/light"},
                  {"label": "Medium Roasts", "url": "/category/medium"},
                  {"label": "Dark Roasts", "url": "/category/dark"},
                  {"label": "Subscriptions", "url": "/subscriptions"}
                ]
              },
              {
                "heading": "Learn",
                "links": [
                  {"label": "Brewing Guides", "url": "/guides"},
                  {"label": "Origin Stories", "url": "/origins"},
                  {"label": "Our Roasting Process", "url": "/roasting"},
                  {"label": "Blog", "url": "/blog"}
                ]
              },
              {
                "heading": "Company",
                "links": [
                  {"label": "Our Story", "url": "/story"},
                  {"label": "Wholesale", "url": "/wholesale"},
                  {"label": "FAQ", "url": "/faq"},
                  {"label": "Contact", "url": "/contact"}
                ]
              }
            ],
            "copyright_text": "2026 The Daily Grind. Roasted with care in Portland, OR.",
            "show_social_icons": true,
            "social_platforms": ["instagram", "facebook", "youtube", "pinterest"]
          }
        }
      ]
    }
  }
}
```

---

## Appendix: Environment Variables Quick Reference

### backend/.env

| Variable | Required | Description | Default |
|---|---|---|---|
| `SECRET_KEY` | Yes | Django cryptographic secret | (must set) |
| `DEBUG` | Yes | Enable debug mode | `True` |
| `ALLOWED_HOSTS` | Yes | Comma-separated allowed hosts | `localhost,127.0.0.1` |
| `MCP_SERVER_API_KEY` | Yes | Auth key for MCP → Django | (must set) |
| `NEXTJS_PREVIEW_BASE_URL` | Yes | Next.js base URL | `http://localhost:3000` |
| `CORS_ALLOWED_ORIGINS` | Yes | Allowed browser origins | `http://localhost:3000` |

### mcp-server/.env

| Variable | Required | Description | Default |
|---|---|---|---|
| `DJANGO_API_BASE_URL` | Yes | Django API base URL | `http://localhost:8000/api/v1` |
| `DJANGO_API_KEY` | Yes | Must match backend's `MCP_SERVER_API_KEY` | (must set) |

### frontend/.env.local

| Variable | Required | Description | Default |
|---|---|---|---|
| `NEXT_PUBLIC_DJANGO_API_URL` | Yes | Django URL for browser | `http://localhost:8000` |
| `DJANGO_API_KEY` | Yes | Server-side Django key | (must set) |
| `IMAGE_SERVICE` | No | `pollinations` or `unsplash` | `pollinations` |

---

## Appendix: Django Admin Quick Reference

| Task | Path |
|---|---|
| List all themes | Admin → Themes |
| View a draft theme | Admin → Themes → click theme name |
| Publish a theme | Admin → Themes → check theme → Action: Publish |
| Archive a theme | Admin → Themes → open theme → change Status to Archived |
| View components | Admin → Components |
| View schema versions | Admin → Schema Versions |
| Create a user | Admin → Users → Add User |

---

*This guide covers version 1.0.0 of the AI-Driven E-Commerce Theme Engine.*
