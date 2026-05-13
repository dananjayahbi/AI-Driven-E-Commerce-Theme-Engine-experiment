import os
from dotenv import load_dotenv

load_dotenv()

DJANGO_API_BASE_URL = os.getenv("DJANGO_API_BASE_URL", "http://localhost:8000/api/v1")
DJANGO_API_KEY = os.getenv("DJANGO_API_KEY", "")
MCP_SERVER_PORT = int(os.getenv("MCP_SERVER_PORT", "8001"))
MCP_AGENT_API_KEY = os.getenv("MCP_AGENT_API_KEY", "")
SCHEMA_CACHE_TTL = int(os.getenv("SCHEMA_CACHE_TTL", "60"))
MAX_VALIDATION_RETRIES = int(os.getenv("MAX_VALIDATION_RETRIES", "3"))
