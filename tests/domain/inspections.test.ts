import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { deleteHive } from '@/domain/hives';
import { createInspection, listInspections } from '@/domain/inspections';
import { ValidationError } from '@/domain/errors';
import { closeTestDb, insertHive, resetDb } from '../helpers/db';

const VALID = {
  inspectedOn: '2026-06-01',
  populationFrames: 8,
  broodFrames: 5,
  foodSupply: 6,
  emptyFrames: 2,
  queenAge: 3,
};

beforeEach(async () => {
  await resetDb();
});

afterAll(async () => {
  await closeTestDb();
});

describe('inspection numbers', () => {
  const fields = ['populationFrames', 'broodFrames', 'foodSupply', 'emptyFrames', 'queenAge'] as const;

  for (const field of fields) {
    it(`refuses ${field} of 21 on that field`, async () => {
      const hiveId = await insertHive();
      const error = await createInspection(hiveId, { ...VALID, [field]: 21 }).catch((err: unknown) => err);
      expect(error).toBeInstanceOf(ValidationError);
      expect(error).toMatchObject({ field, messageKey: 'validation.numberRange' });
    });

    it(`accepts ${field} of 0 and of 20`, async () => {
      const hiveId = await insertHive();
      await createInspection(hiveId, { ...VALID, [field]: 0 });
      await createInspection(hiveId, { ...VALID, [field]: 20 });
      expect(await listInspections(hiveId)).toHaveLength(2);
    });
  }

  it('refuses a date that does not exist', async () => {
    const hiveId = await insertHive();
    const error = await createInspection(hiveId, { ...VALID, inspectedOn: '2026-02-30' }).catch((err: unknown) => err);
    expect(error).toMatchObject({ field: 'inspectedOn', messageKey: 'validation.dateInvalid' });
  });

  it('lists the newest inspection first', async () => {
    const hiveId = await insertHive();
    await createInspection(hiveId, { ...VALID, inspectedOn: '2026-05-01' });
    await createInspection(hiveId, { ...VALID, inspectedOn: '2026-06-15' });
    const dates = (await listInspections(hiveId)).map((i) => i.inspectedOn);
    expect(dates).toEqual(['2026-06-15', '2026-05-01']);
  });

  it('removes a hive together with its inspections', async () => {
    const hiveId = await insertHive();
    await createInspection(hiveId, VALID);
    await deleteHive(hiveId);
    expect(await listInspections(hiveId)).toHaveLength(0);
  });
});

describe('inspection note', () => {
  it('stores the note with the inspection', async () => {
    const hiveId = await insertHive();
    await createInspection(hiveId, { ...VALID, note: 'Βασίλισσα ήρεμη, πολλά αυγά' });
    expect((await listInspections(hiveId))[0].note).toBe('Βασίλισσα ήρεμη, πολλά αυγά');
  });

  it('trims the note and accepts an empty one', async () => {
    const hiveId = await insertHive();
    await createInspection(hiveId, { ...VALID, note: '   κάτι   ' });
    await createInspection(hiveId, { ...VALID, inspectedOn: '2026-06-02', note: '' });
    const notes = (await listInspections(hiveId)).map((row) => row.note);
    expect(notes).toEqual(['', 'κάτι']);
  });

  it('accepts a note of 500 characters and refuses 501', async () => {
    const hiveId = await insertHive();
    await createInspection(hiveId, { ...VALID, note: 'α'.repeat(500) });
    const error = await createInspection(hiveId, { ...VALID, note: 'α'.repeat(501) }).catch((err: unknown) => err);
    expect(error).toMatchObject({ field: 'note', messageKey: 'validation.noteLength' });
  });
});
