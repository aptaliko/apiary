import { hash } from '@node-rs/argon2';
import { randomUUID } from 'node:crypto';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import * as schema from '@/db/schema';
import { auth } from '@/lib/auth';
import { AuthorizationError, requireOwner } from '@/lib/guards';
import { OWNER_EMAIL } from '@/lib/owner';
import { closeTestDb, resetDb, testDb } from '../helpers/db';

const PASSWORD = 'correct-horse-battery';
const BASE = 'http://localhost:3000';

// The one owner, as the seed command will create it: a user row and a credential account
// holding the argon2 hash of the password.
async function createOwnerRow(password = PASSWORD): Promise<string> {
  const userId = randomUUID();
  await testDb.insert(schema.users).values({ id: userId, email: OWNER_EMAIL, name: 'Ιδιοκτήτης' });
  await testDb.insert(schema.accounts).values({
    id: randomUUID(),
    accountId: userId,
    providerId: 'credential',
    userId,
    password: await hash(password),
  });
  return userId;
}

function signInRequest(password: string, forwardedFor?: string): Request {
  return new Request(`${BASE}/api/auth/sign-in/email`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      origin: BASE,
      ...(forwardedFor ? { 'x-forwarded-for': forwardedFor } : {}),
    },
    body: JSON.stringify({ email: OWNER_EMAIL, password }),
  });
}

beforeEach(async () => {
  await resetDb();
});

afterAll(async () => {
  await closeTestDb();
});

describe('owner sign-in', () => {
  it('signs the owner in with the right password', async () => {
    await createOwnerRow();
    const result = await auth.api.signInEmail({ body: { email: OWNER_EMAIL, password: PASSWORD } });
    expect(result.user.email).toBe(OWNER_EMAIL);
  });

  it('refuses a wrong password', async () => {
    await createOwnerRow();
    await expect(
      auth.api.signInEmail({ body: { email: OWNER_EMAIL, password: 'wrong-password-here' } }),
    ).rejects.toThrow();
  });

  it('refuses sign-up: the owner is the only account', async () => {
    const response = await auth.handler(
      new Request(`${BASE}/api/auth/sign-up/email`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: BASE },
        body: JSON.stringify({ email: 'someone@example.com', password: 'another-long-password', name: 'Άλλος' }),
      }),
    );
    expect(response.status).toBeGreaterThanOrEqual(400);
  });

  it('answers the sixth sign-in attempt from one address with 429', async () => {
    await createOwnerRow();
    const statuses: number[] = [];
    for (let i = 0; i < 6; i += 1) {
      const response = await auth.handler(signInRequest('wrong-password-here', '203.0.113.7'));
      statuses.push(response.status);
    }
    expect(statuses.slice(0, 5).every((status) => status !== 429)).toBe(true);
    expect(statuses[5]).toBe(429);
  });
});

describe('owner guard', () => {
  it('refuses a request with no session with UNAUTHENTICATED', async () => {
    const error = await requireOwner(new Headers()).catch((err: unknown) => err);
    expect(error).toBeInstanceOf(AuthorizationError);
    expect((error as AuthorizationError).code).toBe('UNAUTHENTICATED');
  });
});
