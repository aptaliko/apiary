import { getOwnerSession } from '@/lib/session';

export type AuthorizationCode = 'UNAUTHENTICATED';

export class AuthorizationError extends Error {
  constructor(public readonly code: AuthorizationCode) {
    super(code);
    this.name = 'AuthorizationError';
  }
}

// Every server action calls this first, never only the UI.
export async function requireOwner(requestHeaders?: Headers): Promise<{ userId: string }> {
  const session = await getOwnerSession(requestHeaders);
  if (!session) throw new AuthorizationError('UNAUTHENTICATED');
  return { userId: session.userId };
}
