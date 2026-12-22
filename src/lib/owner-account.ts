import { hash } from '@node-rs/argon2';
import { and, eq } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { db } from '@/db/client';
import * as schema from '@/db/schema';
import { OWNER_EMAIL } from '@/lib/owner';

const MIN_PASSWORD_LENGTH = 12;
const MAX_PASSWORD_LENGTH = 128;

export class OwnerExistsError extends Error {
  constructor() {
    super('OWNER_EXISTS');
    this.name = 'OwnerExistsError';
  }
}

export class OwnerMissingError extends Error {
  constructor() {
    super('OWNER_MISSING');
    this.name = 'OwnerMissingError';
  }
}

export class PasswordLengthError extends Error {
  constructor() {
    super('PASSWORD_LENGTH');
    this.name = 'PasswordLengthError';
  }
}

// The owner's password must be 12 to 128 characters (the sign-in limit is 128 too).
export function validateOwnerPassword(password: string): void {
  if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
    throw new PasswordLengthError();
  }
}

// Creates the single owner: a user row and a credential account holding the argon2 hash.
export async function createOwner(password: string): Promise<void> {
  validateOwnerPassword(password);
  const passwordHash = await hash(password);
  await db.transaction(async (tx) => {
    const existing = await tx
      .select({ id: schema.users.id })
      .from(schema.users)
      .where(eq(schema.users.email, OWNER_EMAIL));
    if (existing.length > 0) throw new OwnerExistsError();

    const [user] = await tx
      .insert(schema.users)
      .values({ email: OWNER_EMAIL, name: 'Ιδιοκτήτης', emailVerified: false })
      .returning({ id: schema.users.id });
    await tx.insert(schema.accounts).values({
      id: randomUUID(),
      accountId: user.id,
      providerId: 'credential',
      userId: user.id,
      password: passwordHash,
    });
  });
}

// Replaces the owner's password and ends every session the owner had, so no one stays signed in
// with the old password.
export async function setOwnerPassword(password: string): Promise<void> {
  validateOwnerPassword(password);
  const passwordHash = await hash(password);
  await db.transaction(async (tx) => {
    const [owner] = await tx
      .select({ id: schema.users.id })
      .from(schema.users)
      .where(eq(schema.users.email, OWNER_EMAIL));
    if (!owner) throw new OwnerMissingError();

    await tx
      .update(schema.accounts)
      .set({ password: passwordHash, updatedAt: new Date() })
      .where(and(eq(schema.accounts.userId, owner.id), eq(schema.accounts.providerId, 'credential')));
    await tx.delete(schema.sessions).where(eq(schema.sessions.userId, owner.id));
  });
}
