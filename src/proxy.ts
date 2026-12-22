import { NextRequest, NextResponse } from 'next/server';
import { t } from '@/i18n';
import { securityHeaders } from '@/lib/security-headers';
import { logger } from '@/lib/logger';
import { logUnexpected } from '@/lib/unexpected';

// Next 16 calls this file proxy.ts (middleware.ts is deprecated). It runs before
// every page and route: it sets the security headers, refuses cross-site unsafe
// requests, and gives each request a fresh CSP nonce.

const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

// True when the Origin is a URL for the host this request was sent to. A malformed Origin
// is not the same site: it is refused, not left to throw.
function sameSite(origin: string, host: string | null): boolean {
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

// Every request gets an id here. It goes on the request (route handlers and pages read it from
// the x-request-id header) and on the response (the browser and the Caddy access log can carry it),
// and it is written on the lines this file logs, so one request's lines can be found together.
export function proxy(request: NextRequest): NextResponse {
  const requestId = crypto.randomUUID();
  try {
    return handle(request, requestId);
  } catch (err) {
    logUnexpected('proxy', err, requestId);
    return new NextResponse(t('errors.UNEXPECTED'), { status: 500, headers: { 'x-request-id': requestId } });
  }
}

function handle(request: NextRequest, requestId: string): NextResponse {
  // A state-changing request from another site is refused before any handler
  // runs. Requests without an Origin header (non-browser clients, same-site
  // navigations) are not blocked here; the handlers still check sessions.
  const origin = request.headers.get('origin');
  if (UNSAFE_METHODS.has(request.method) && origin !== null) {
    if (!sameSite(origin, request.headers.get('host'))) {
      // No path and no origin in the line: a path can carry a one-time token.
      logger.warn('request refused: cross-site', {
        'http.request.method': request.method,
        'request.id': requestId,
      });
      return new NextResponse('Forbidden', { status: 403, headers: { 'x-request-id': requestId } });
    }
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const policy = securityHeaders({
    nonce,
    isProduction: process.env.NODE_ENV === 'production',
    isDev: process.env.NODE_ENV === 'development',
  });

  // Next reads the nonce from the request's CSP header and applies it to its own
  // inline scripts, so the policy goes on the request as well as the response.
  const headers = new Headers(request.headers);
  headers.set('Content-Security-Policy', policy['Content-Security-Policy']);
  headers.set('x-nonce', nonce);
  headers.set('x-request-id', requestId);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set('x-request-id', requestId);
  for (const [name, value] of Object.entries(policy)) {
    response.headers.set(name, value);
  }
  return response;
}

// API routes stay in scope on purpose: the cross-site check then covers the
// Better Auth endpoints too. Prefetches are skipped, as the Next.js guide advises.
export const config = {
  matcher: [
    {
      source: '/((?!_next/static|_next/image|favicon.ico).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};
