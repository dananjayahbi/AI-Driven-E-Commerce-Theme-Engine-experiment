import { NextRequest, NextResponse } from 'next/server';

const DJANGO_API_URL =
  process.env.DJANGO_API_URL || process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000/api/v1';
const DJANGO_API_KEY = process.env.DJANGO_API_KEY || 'mcp-server-secret-key-change-me';

const headers = () => ({
  'X-API-Key': DJANGO_API_KEY,
  'Content-Type': 'application/json',
});

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const res = await fetch(`${DJANGO_API_URL}/component-categories/${params.slug}/`, {
      method: 'DELETE',
      headers: headers(),
      cache: 'no-store',
    });
    if (res.status === 204) return new NextResponse(null, { status: 204 });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ error: 'Failed to reach API' }, { status: 502 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const body = await request.json();
    const res = await fetch(`${DJANGO_API_URL}/component-categories/${params.slug}/`, {
      method: 'PATCH',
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
