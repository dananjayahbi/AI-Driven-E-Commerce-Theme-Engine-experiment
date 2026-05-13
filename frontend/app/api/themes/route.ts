import { NextRequest, NextResponse } from 'next/server';

const DJANGO_API_URL =
  process.env.DJANGO_API_URL || process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000/api/v1';
const DJANGO_API_KEY = process.env.DJANGO_API_KEY || 'mcp-server-secret-key-change-me';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');

  const djangoUrl = status
    ? `${DJANGO_API_URL}/themes/?status=${encodeURIComponent(status)}`
    : `${DJANGO_API_URL}/themes/`;

  try {
    const res = await fetch(djangoUrl, {
      headers: { 'X-API-Key': DJANGO_API_KEY },
      cache: 'no-store',
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ error: 'Failed to reach API' }, { status: 502 });
  }
}
