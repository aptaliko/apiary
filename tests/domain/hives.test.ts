import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createHive, deleteHive, getHive, listHives, renameHive } from '@/domain/hives';
import { NotFoundError, ValidationError } from '@/domain/errors';
import { closeTestDb, insertHive, resetDb } from '../helpers/db';

beforeEach(async () => {
  await resetDb();
});

afterAll(async () => {
  await closeTestDb();
});

describe('hive names', () => {
  it('keeps a numeric name exactly as typed, leading zeros included', async () => {
    const hive = await createHive('007');
    expect(hive.name).toBe('007');
  });

  it('trims the surrounding spaces and keeps the rest of the name', async () => {
    const hive = await createHive('  Κυψέλη 3  ');
    expect(hive.name).toBe('Κυψέλη 3');
  });

  it('refuses a name of 41 characters with the name field and the length message', async () => {
    const error = await createHive('a'.repeat(41)).catch((err: unknown) => err);
    expect(error).toBeInstanceOf(ValidationError);
    expect(error).toMatchObject({ field: 'name', messageKey: 'validation.hiveNameLength' });
  });

  it('accepts a name of exactly 40 characters', async () => {
    const hive = await createHive('a'.repeat(40));
    expect(hive.name).toHaveLength(40);
  });

  it('renames a hive and refuses an empty name', async () => {
    const id = await insertHive({ name: 'Παλιό' });
    const renamed = await renameHive(id, 'Νέο');
    expect(renamed.name).toBe('Νέο');
    await expect(renameHive(id, '   ')).rejects.toBeInstanceOf(ValidationError);
  });
});

describe('hive lookup and removal', () => {
  it('returns null for a malformed id instead of a database error', async () => {
    expect(await getHive('not-a-uuid')).toBeNull();
  });

  it('lists hives in the order they were created', async () => {
    await insertHive({ name: 'Πρώτη' });
    await insertHive({ name: 'Δεύτερη' });
    expect((await listHives()).map((h) => h.name)).toEqual(['Πρώτη', 'Δεύτερη']);
  });

  it('refuses to delete an unknown hive with NotFoundError', async () => {
    await expect(deleteHive('00000000-0000-0000-0000-000000000000')).rejects.toBeInstanceOf(NotFoundError);
  });
});
