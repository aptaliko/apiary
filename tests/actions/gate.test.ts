import { randomUUID } from 'node:crypto';
import { hash } from '@node-rs/argon2';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import * as schema from '@/db/schema';
import { createHarvestAction, deleteHarvestAction, updateHarvestAction } from '@/actions/harvests';
import { createHiveAction, deleteHiveAction, renameHiveAction } from '@/actions/hives';
import { createInspectionAction, deleteInspectionAction, updateInspectionAction } from '@/actions/inspections';
import { auth } from '@/lib/auth';
import { OWNER_EMAIL } from '@/lib/owner';
import { t } from '@/i18n';
import { closeTestDb, insertHive, resetDb, testDb } from '../helpers/db';

// The actions read the request headers through next/headers. The test sets them: empty for "no
// session", or the owner's session cookie after a real sign-in.
const state = vi.hoisted(() => ({ headers: new Headers() }));
vi.mock('next/headers', () => ({ headers: async () => state.headers }));

const PASSWORD = 'correct-horse-battery';
const VALID_INSPECTION = {
  inspectedOn: '2026-06-01',
  populationFrames: 8,
  broodFrames: 5,
  foodSupply: 6,
  emptyFrames: 2,
  queenAge: 3,
};
const VALID_HARVEST = { harvestedOn: '2026-08-01', kilograms: 9 };

async function signInAsOwner(): Promise<void> {
  const userId = randomUUID();
  await testDb.insert(schema.users).values({ id: userId, email: OWNER_EMAIL, name: 'Ιδιοκτήτης' });
  await testDb.insert(schema.accounts).values({
    id: randomUUID(),
    accountId: userId,
    providerId: 'credential',
    userId,
    password: await hash(PASSWORD),
  });
  const { headers } = await auth.api.signInEmail({
    body: { email: OWNER_EMAIL, password: PASSWORD },
    returnHeaders: true,
  });
  const cookie = headers
    .getSetCookie()
    .map((line) => line.split(';')[0])
    .join('; ');
  state.headers = new Headers({ cookie });
}

beforeEach(async () => {
  await resetDb();
  state.headers = new Headers();
});

afterAll(async () => {
  await closeTestDb();
});

describe('actions without a session', () => {
  it('refuse every write with the sign-in message and change nothing', async () => {
    const hiveId = await insertHive();
    await testDb.insert(schema.inspections).values({ hiveId, ...VALID_INSPECTION });
    await testDb.insert(schema.harvests).values({ hiveId, ...VALID_HARVEST });
    const [inspection] = await testDb.select().from(schema.inspections);
    const [harvest] = await testDb.select().from(schema.harvests);

    const results = await Promise.all([
      createHiveAction('Νέα'),
      renameHiveAction(hiveId, 'Άλλο'),
      deleteHiveAction(hiveId),
      createInspectionAction(hiveId, VALID_INSPECTION),
      updateInspectionAction(inspection.id, VALID_INSPECTION),
      deleteInspectionAction(inspection.id),
      createHarvestAction(hiveId, VALID_HARVEST),
      updateHarvestAction(harvest.id, VALID_HARVEST),
      deleteHarvestAction(harvest.id),
    ]);

    for (const result of results) {
      expect(result).toEqual({ ok: false, message: t('errors.UNAUTHENTICATED') });
    }
    expect(await testDb.select().from(schema.hives)).toHaveLength(1);
    expect(await testDb.select().from(schema.inspections)).toHaveLength(1);
    expect(await testDb.select().from(schema.harvests)).toHaveLength(1);
  });
});

describe('actions with the owner signed in', () => {
  beforeEach(async () => {
    await signInAsOwner();
  });

  it('creates a hive', async () => {
    const result = await createHiveAction('Κυψέλη 1');
    expect(result.ok).toBe(true);
  });

  it('returns the field and its Greek message for a number out of range', async () => {
    const hiveId = await insertHive();
    const result = await createInspectionAction(hiveId, { ...VALID_INSPECTION, populationFrames: 21 });
    expect(result).toEqual({
      ok: false,
      message: t('validation.numberRange', { min: 0, max: 20 }),
      field: 'populationFrames',
    });
  });

  it('saves a valid inspection', async () => {
    const hiveId = await insertHive();
    const result = await createInspectionAction(hiveId, VALID_INSPECTION);
    expect(result.ok).toBe(true);
  });
});
