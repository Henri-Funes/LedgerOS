import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
const BASE = process.env.EXTERNAL_API_BASE_URL!;

const join = (parts?: string[]) => '/' + (parts?.join('/') ?? '');

async function forward(req: NextRequest, path: string, method: string) {
  const token = req.cookies.get('EXT_TOKEN')?.value;
  if (!token) return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });

  const init: RequestInit = {
    method,
    headers: {
      'Authorization': `Bearer ${token}`,
      // preserva content-type si viene
      ...(req.headers.get('content-type') ? { 'Content-Type': req.headers.get('content-type')! } : {})
    },
    cache: 'no-store',
  };

  if (method !== 'GET' && method !== 'HEAD') {
    init.body = await req.text();
  }

  const upstream = await fetch(`${BASE}${path}`, init);
  const data = await upstream.text(); // soporta JSON o texto
  return new NextResponse(data, {
    status: upstream.status,
    headers: { 'Content-Type': upstream.headers.get('content-type') ?? 'application/json' },
  });
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const resolvedParams = await params;
  return forward(req, join(resolvedParams.path), 'GET');
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const resolvedParams = await params;
  return forward(req, join(resolvedParams.path), 'POST');
}

// agrega PUT/PATCH/DELETE si los necesitas con la misma helper