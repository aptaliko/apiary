import { unstable_rethrow } from 'next/navigation';
import { t } from '@/i18n';
import { errorFields, logger } from '@/lib/logger';

// Unexpected errors are handled in one place: the person sees a generic Greek message, the
// log gets the place and the error's type and code, and nothing else. Messages can carry
// addresses and other personal data, so they are never logged or shown.

// Type and code of an error, for example `Error 23505` or `TypeError`.
export function errorLabel(err: unknown): string {
  const name = err instanceof Error ? err.name : 'UnknownError';
  const code = (err as { code?: unknown } | null)?.code;
  return typeof code === 'string' ? `${name} ${code}` : name;
}

// The place, the request id when there is one, and the error's type, code and first stack
// frames. Never the message.
export function logUnexpected(where: string, err: unknown, requestId?: string): void {
  logger.error('unexpected error', { where, 'request.id': requestId, ...errorFields(err) });
}

// The request id the proxy gave the request, when the first argument is a request.
function requestIdOf(args: unknown[]): string | undefined {
  const first = args[0];
  return first instanceof Request ? (first.headers.get('x-request-id') ?? undefined) : undefined;
}

// The answer to an unexpected error in a route handler: a plain 500 in Greek.
export function unexpectedResponse(): Response {
  return new Response(t('errors.UNEXPECTED'), {
    status: 500,
    headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
  });
}

// Wraps a route handler. Next.js redirects and not-found are thrown errors and pass through
// unchanged (unstable_rethrow); anything else is logged and answered with unexpectedResponse.
export function withUnexpectedHandling<Args extends unknown[]>(
  where: string,
  handler: (...args: Args) => Promise<Response>,
): (...args: Args) => Promise<Response> {
  return async (...args: Args) => {
    try {
      return await handler(...args);
    } catch (err) {
      unstable_rethrow(err);
      logUnexpected(where, err, requestIdOf(args));
      return unexpectedResponse();
    }
  };
}

// Client side: a call that never reached the server (no network, the server restarted) rejects.
// It gets the same shape as a server failure, so the form shows a message instead of breaking.
export async function settle<T>(pending: Promise<T>): Promise<T | { ok: false; message: string }> {
  try {
    return await pending;
  } catch (err) {
    // The browser has no log sink, so this one is written with the console directly.
    console.error(`[unexpected] a request to the server: ${errorLabel(err)}`);
    return { ok: false, message: t('errors.NETWORK') };
  }
}
