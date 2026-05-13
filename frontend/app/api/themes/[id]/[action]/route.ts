import { NextRequest, NextResponse } from 'next/server';

const DJANGO_API_URL =
  process.env.DJANGO_API_URL || process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000/api/v1';
const DJANGO_API_KEY = process.env.DJANGO_API_KEY || 'mcp-server-secret-key-change-me';

// POST /api/themes/[id]/[action]  →  Django /themes/{id}/{action}/
export async function POST(
  _request: NextRequest,
  { params }: { params: { id: string; action: string } }
) {
  const { id, action } = params;
  const allowed = ['approve', 'reject', 'publish', 'archive'];
  if (!allowed.includes(action)) {
    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  }

  try {
    const res = await fetch(`${DJANGO_API_URL}/themes/${id}/${action}/`, {
      method: 'POST',
      headers: {
        'X-API-Key': DJANGO_API_KEY,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ error: 'Failed to reach API' }, { status: 502 });
  }
}
