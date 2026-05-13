# AI-Driven E-Commerce Theme Engine

An automated theme generation system that uses AI agents to create complete, schema-validated e-commerce storefront themes. The AI produces structured JSON configurations which are rendered by a deterministic Next.js frontend — no AI-generated code ever executes in the browser.

## Architecture Overview

```
┌─────────────┐     MCP Tools     ┌─────────────┐     REST API     ┌──────────────┐
│  AI Agent   │ ───────────────► │  MCP Server │ ──────────────► │    Django    │
│  (Claude)   │                  │  (FastAPI)  │                  │   Backend    │
└─────────────┘                  └─────────────┘                  └──────┬───────┘
                                                                          │
                                                                          │ REST API
                                                                          ▼
                                                                   ┌──────────────┐
                                                                   │   Next.js    │
                                                                   │  Renderer    │
                                                                   └──────────────┘
```

### Three Services

| Service | Tech | Port | Purpose |
|---------|------|------|---------|
| Django Backend | Django 4.2 + SQLite | 8000 | Data store, REST API, Admin UI |
| MCP Server | FastAPI + Python | 8001 | AI-facing tool interface |
| Next.js Frontend | Next.js 14 | 3000 | SDUI renderer |

## Project Structure

```
AI-Driven-E-Commerce-Theme-Engine-experiment/
├── architecture-plan/    # System design documents (1-9)
├── backend/             # Django backend
│   ├── theme_engine/    # Django project settings
│   ├── core/            # Shared auth/middleware
│   ├── themes/          # Main domain app (models, API, admin)
│   └── users/           # User management
├── mcp-server/          # FastAPI MCP Server
│   ├── main.py          # Entry point
│   ├── services/        # Django client + validator
│   └── tools/           # Individual MCP tool handlers
└── frontend/            # Next.js App Router renderer
    ├── app/             # Routes (preview, store)
    ├── components/
    │   ├── sections/    # 15 section components
    │   └── theme-renderer/ # Core rendering pipeline
    ├── lib/             # API client + image resolver
    └── styles/          # Global CSS with theme variables
```

## Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- npm or yarn

### Step 1: Django Backend

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Edit .env: set SECRET_KEY and MCP_SERVER_API_KEY
python manage.py migrate
python manage.py seed_data      # Seeds schema v1.0.0 and all 15 components
python manage.py createsuperuser
python manage.py runserver      # Runs on http://localhost:8000
```

### Step 2: MCP Server

```bash
cd mcp-server
pip install -r requirements.txt
cp .env.example .env
# Edit .env: set DJANGO_API_KEY (must match backend's MCP_SERVER_API_KEY)
python main.py                  # Runs on http://localhost:8001
```

### Step 3: Next.js Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local
# Edit .env.local: set DJANGO_API_KEY
npm run dev                     # Runs on http://localhost:3000
```

### Step 4: Access Admin

Open http://localhost:8000/admin and log in with your superuser credentials.

## AI Agent Usage

The AI agent uses the MCP Server tools in this sequence:

1. **`GET /tools/get_schema`** — Load the current JSON schema
2. **`GET /tools/get_component_library`** — Load available UI components  
3. **`POST /tools/validate_theme`** — Validate generated theme JSON
4. **`POST /tools/push_to_staging`** — Submit theme to Django as draft

All requests require `X-API-Key: <MCP_AGENT_API_KEY>` header.

## Theme Lifecycle

```
AI generates → draft → (admin review) → published → (Theme Store)
                    ↘ archived
```

- **draft**: Newly submitted by AI, awaiting human review
- **published**: Reviewed and approved by admin, visible in Theme Store
- **archived**: Withdrawn from Theme Store

## Available Components (15)

| Type Key | Component |
|----------|-----------|
| `HeroBanner` | Full-width hero with image, headline, CTA |
| `FeaturedProducts` | Product grid from backend data |
| `AnnouncementBar` | Narrow promotional bar |
| `NavigationHeader` | Site navigation with logo |
| `CategoryGrid` | Category browse cards |
| `Testimonials` | Customer reviews |
| `NewsletterSignup` | Email capture form |
| `ContentBlock` | Two-column text + image |
| `ContactForm` | Configurable inquiry form |
| `Footer` | Multi-column footer |
| `ProductCarousel` | Horizontal scrollable products |
| `PromoBanner` | Promotional section |
| `VideoEmbed` | YouTube/Vimeo embed |
| `BrandStory` | Rich brand narrative |
| `TrustBadges` | Trust signal icons |

## Environment Variables

### Backend (`backend/.env`)
| Variable | Description |
|----------|-------------|
| `SECRET_KEY` | Django secret key |
| `DEBUG` | Enable debug mode (True/False) |
| `ALLOWED_HOSTS` | Comma-separated allowed hosts |
| `MCP_SERVER_API_KEY` | Key for MCP Server → Django auth |
| `NEXTJS_PREVIEW_BASE_URL` | Next.js base URL for preview links |
| `CORS_ALLOWED_ORIGINS` | Allowed CORS origins |

### MCP Server (`mcp-server/.env`)
| Variable | Description |
|----------|-------------|
| `DJANGO_API_BASE_URL` | Django API base URL |
| `DJANGO_API_KEY` | Must match Django's `MCP_SERVER_API_KEY` |
| `MCP_AGENT_API_KEY` | Key for AI Agent → MCP Server auth |
| `MCP_SERVER_PORT` | Server port (default: 8001) |

### Frontend (`frontend/.env.local`)
| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_DJANGO_API_URL` | Django API URL (browser-visible) |
| `DJANGO_API_KEY` | Server-side Django auth key |
| `IMAGE_SERVICE` | `pollinations` or `unsplash` |

## Preview a Theme

After submitting a theme via the AI agent or directly through the admin:

1. Open Django admin: http://localhost:8000/admin
2. Navigate to Themes → click the theme
3. Click "Open Preview" link, or use the preview URL:
   ```
   http://localhost:3000/preview/<theme-uuid>
   ```

## Security Architecture

- **AI Agent** can only call 4 MCP tools — no direct database or filesystem access
- **MCP Server** validates all AI output before forwarding to Django
- **Three-point validation**: MCP local → MCP pre-push → Django model `clean()`
- **No AI-generated code** ever executes in the browser
- **Text-only rendering**: All prop values rendered as text nodes (no `dangerouslySetInnerHTML`)
- **URL validation**: CTA links validated to use only `http(s)` schemes
