import { randomUUID } from 'node:crypto';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import * as schema from '@/db/schema';
import { auth } from '@/lib/auth';
import { OWNER_EMAIL } from '@/lib/owner';
import {
  changeOwnerPassword,
  createOwner,
  OwnerExistsError,
  OwnerMissingError,
  ownerExists,
  PasswordLengthError,
  setOwnerPassword,
  WrongPasswordError,
} from '@/lib/owner-account';
import { closeTestDb, resetDb, testDb } from '../helpers/db';

const FIRST = 'abcdefghijkl';
const SECOND = 'newpassword123';
const DAY = 60 * 60 * 24 * 1000;

beforeEach(async () => {
  await resetDb();
});

afterAll(async () => {
  await closeTestDb();
});

describe('createOwner', () => {
  it('creates the owner once: a second attempt is refused and one user row remains', async () => {
    await createOwner(FIRST);
    await expect(createOwner(FIRST)).rejects.toBeInstanceOf(OwnerExistsError);
    expect(await testDb.select().from(schema.users)).toHaveLength(1);
  });

  it('refuses a password shorter than twelve characters', async () => {
    await expect(createOwner('short')).rejects.toThrow();
    expect(await testDb.select().from(schema.users)).toHaveLength(0);
  });
});

describe('setOwnerPassword', () => {
  it('refuses when no owner exists', async () => {
    await expect(setOwnerPassword(SECOND)).rejects.toBeInstanceOf(OwnerMissingError);
  });

  it('replaces the password and ends the sessions that existed before the change', async () => {
    await createOwner(FIRST);
    const [owner] = await testDb.select().from(schema.users);
    await testDb.insert(schema.sessions).values({
      id: randomUUID(),
      token: randomUUID(),
      userId: owner.id,
      expiresAt: new Date(Date.now() + DAY),
    });
    expect(await testDb.select().from(schema.sessions)).toHaveLength(1);

    await setOwnerPassword(SECOND);

    expect(await testDb.select().from(schema.sessions)).toHaveLength(0);
    await expect(auth.api.signInEmail({ body: { email: OWNER_EMAIL, password: FIRST } })).rejects.toThrow();
    const result = await auth.api.signInEmail({ body: { email: OWNER_EMAIL, password: SECOND } });
    expect(result.user.email).toBe(OWNER_EMAIL);
  });
});

describe('ownerExists', () => {
  it('is false before the owner is created and true after', async () => {
    expect(await ownerExists()).toBe(false);
    await createOwner(FIRST);
    expect(await ownerExists()).toBe(true);
  });
});

describe('changeOwnerPassword', () => {
  it('refuses when no owner exists', async () => {
    await expect(changeOwnerPassword(FIRST, SECOND)).rejects.toBeInstanceOf(OwnerMissingError);
  });

  it('refuses a wrong current password, and the old password still works', async () => {
    await createOwner(FIRST);
    await expect(changeOwnerPassword('not-the-password', SECOND)).rejects.toBeInstanceOf(WrongPasswordError);
    const result = await auth.api.signInEmail({ body: { email: OWNER_EMAIL, password: FIRST } });
    expect(result.user.email).toBe(OWNER_EMAIL);
  });

  it('refuses a new password shorter than twelve characters, and changes nothing', async () => {
    await createOwner(FIRST);
    await expect(changeOwnerPassword(FIRST, 'short')).rejects.toBeInstanceOf(PasswordLengthError);
    const result = await auth.api.signInEmail({ body: { email: OWNER_EMAIL, password: FIRST } });
    expect(result.user.email).toBe(OWNER_EMAIL);
  });

  it('with the right current password, replaces the password and ends every session', async () => {
    await createOwner(FIRST);
    const [owner] = await testDb.select().from(schema.users);
    await testDb.insert(schema.sessions).values({
      id: randomUUID(),
      token: randomUUID(),
      userId: owner.id,
      expiresAt: new Date(Date.now() + DAY),
    });

    await changeOwnerPassword(FIRST, SECOND);

    expect(await testDb.select().from(schema.sessions)).toHaveLength(0);
    await expect(auth.api.signInEmail({ body: { email: OWNER_EMAIL, password: FIRST } })).rejects.toThrow();
    const result = await auth.api.signInEmail({ body: { email: OWNER_EMAIL, password: SECOND } });
    expect(result.user.email).toBe(OWNER_EMAIL);
  });
});
