import { NextRequest, NextResponse } from 'next/server';

const DJANGO_API_URL =
  process.env.DJANGO_API_URL || process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000/api/v1';
const DJANGO_API_KEY = process.env.DJANGO_API_KEY || 'mcp-server-secret-key-change-me';

const headers = () => ({
  'X-API-Key': DJANGO_API_KEY,
  'Content-Type': 'application/json',
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const category = searchParams.get('category');

  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (category) params.set('category', category);

  const url = `${DJANGO_API_URL}/components-library/${params.toString() ? '?' + params.toString() : ''}`;

  try {
    const res = await fetch(url, { headers: headers(), cache: 'no-store' });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ error: 'Failed to reach API' }, { status: 502 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const res = await fetch(`${DJANGO_API_URL}/components-library/`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify(body),
      cache: 'no-store',
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ error: 'Failed to reach API' }, { status: 502 });
  }
}
