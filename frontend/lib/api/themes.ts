const DJANGO_API_URL = process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000/api/v1';
const DJANGO_API_KEY = process.env.DJANGO_API_KEY || '';

export interface GlobalStyles {
  primary_color: string;
  secondary_color?: string;
  accent_color?: string;
  background_color?: string;
  text_color?: string;
  font_family: string;
  heading_font_family?: string;
  border_radius?: string;
}

export interface ThemeMetadata {
  name: string;
  industry: string;
  mood?: string;
  global_styles: GlobalStyles;
}

export interface SectionDefinition {
  type: string;
  id?: string;
  props: Record<string, unknown>;
}

export interface ThemeLayout {
  home_page: SectionDefinition[];
  [page: string]: SectionDefinition[];
}

export interface ThemeConfig {
  theme_metadata: ThemeMetadata;
  layout: ThemeLayout;
}

export interface Theme {
  id: string;
  name: string;
  industry: string;
  status: string;
  json_config: ThemeConfig;
  generation_prompt?: string;
  ai_model_used?: string;
  schema_version: string;
  created_at: string;
  updated_at: string;
  published_at?: string;
  preview_url?: string;
}

/** Server-side: fetch all themes (optionally filtered by status) */
export async function fetchThemes(status?: string): Promise<Theme[]> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (DJANGO_API_KEY) {
      headers['X-API-Key'] = DJANGO_API_KEY;
    }

    const url = status
      ? `${DJANGO_API_URL}/themes/?status=${encodeURIComponent(status)}`
      : `${DJANGO_API_URL}/themes/`;

    const response = await fetch(url, {
      headers,
      cache: 'no-store',
    });

    if (!response.ok) {
      console.error(`Failed to fetch themes: ${response.status}`);
      return [];
    }

    const data = await response.json();
    // DRF returns paginated or plain list
    return Array.isArray(data) ? data : (data.results ?? []);
  } catch (error) {
    console.error('Error fetching themes:', error);
    return [];
  }
}

export async function fetchTheme(themeId: string): Promise<Theme | null> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (DJANGO_API_KEY) {
      headers['X-API-Key'] = DJANGO_API_KEY;
    }

    const response = await fetch(`${DJANGO_API_URL}/themes/${themeId}/`, {
      headers,
      cache: 'no-store', // Always fresh for preview
    });

    if (!response.ok) {
      if (response.status === 404) return null;
      console.error(`Failed to fetch theme ${themeId}: ${response.status}`);
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error(`Error fetching theme ${themeId}:`, error);
    return null;
  }
}
