import { headers } from 'next/headers';
import { auth } from '@/lib/auth';

export type OwnerSession = { userId: string; sessionId: string };

// The signed-in owner for this request, or null. `requestHeaders` is optional: request code
// passes nothing and the headers of the current request are read; tests pass them explicitly.
export async function getOwnerSession(requestHeaders?: Headers): Promise<OwnerSession | null> {
  const result = await auth.api.getSession({
    headers: requestHeaders ?? (await headers()),
  });
  if (!result) return null;
  return { userId: result.user.id, sessionId: result.session.id };
}
