import type { NextRequest } from 'next/server';

export function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (!origin || !host) return false;
  try {
    const url = new URL(origin);
    return url.origin === origin && url.host.toLowerCase() === host.toLowerCase()
      && url.protocol === request.nextUrl.protocol;
  } catch {
    return false;
  }
}

export function redirectAfterPost(url: URL) {
  return new Response(null, {
    status: 303,
    headers: { Location: url.pathname + url.search, 'Cache-Control': 'private, no-store' },
  });
}
