// Response headers for every HTML page (spec section 12). The CSP uses a fresh
// nonce per request, so scripts are allowed only when the nonce matches; inline
// styles are allowed because components set inline style values (progress bars).
// No third-party origins: next/font self-hosts its fonts at build time.

export function buildCsp(nonce: string, isDev: boolean): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
  ].join('; ');
}

export function securityHeaders(input: {
  nonce: string;
  isProduction: boolean;
  isDev: boolean;
}): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Security-Policy': buildCsp(input.nonce, input.isDev),
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  };
  if (input.isProduction) {
    headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains';
  }
  return headers;
}
