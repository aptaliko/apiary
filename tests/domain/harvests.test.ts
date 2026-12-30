import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createHarvest, deleteHarvest, listHarvests, updateHarvest } from '@/domain/harvests';
import { ValidationError } from '@/domain/errors';
import { closeTestDb, insertHive, resetDb } from '../helpers/db';

beforeEach(async () => {
  await resetDb();
});

afterAll(async () => {
  await closeTestDb();
});

describe('harvest kilograms', () => {
  it('refuses 201 kilograms and accepts 200 and 0', async () => {
    const hiveId = await insertHive();
    await expect(createHarvest(hiveId, { harvestedOn: '2026-08-01', kilograms: 201 })).rejects.toBeInstanceOf(
      ValidationError,
    );
    await createHarvest(hiveId, { harvestedOn: '2026-08-01', kilograms: 200 });
    await createHarvest(hiveId, { harvestedOn: '2026-08-02', kilograms: 0 });
    expect(await listHarvests(hiveId)).toHaveLength(2);
  });

  it('refuses a fraction of a kilogram: whole numbers only', async () => {
    const hiveId = await insertHive();
    const error = await createHarvest(hiveId, { harvestedOn: '2026-08-01', kilograms: 12.5 }).catch(
      (err: unknown) => err,
    );
    expect(error).toMatchObject({ field: 'kilograms', messageKey: 'validation.kilogramsRange' });
  });

  it('updates a harvest in place and keeps its id', async () => {
    const hiveId = await insertHive();
    const created = await createHarvest(hiveId, { harvestedOn: '2026-08-01', kilograms: 9 });
    const updated = await updateHarvest(created.id, { harvestedOn: '2026-08-03', kilograms: 14 });
    expect(updated).toMatchObject({ id: created.id, harvestedOn: '2026-08-03', kilograms: 14 });
  });

  it('deletes a harvest', async () => {
    const hiveId = await insertHive();
    const created = await createHarvest(hiveId, { harvestedOn: '2026-08-01', kilograms: 9 });
    await deleteHarvest(created.id);
    expect(await listHarvests(hiveId)).toHaveLength(0);
  });
});

describe('harvest note', () => {
  it('stores the note, trims it, and refuses one of 501 characters', async () => {
    const hiveId = await insertHive();
    await createHarvest(hiveId, { harvestedOn: '2026-08-01', kilograms: 9, note: '  πρώτο μέλι  ' });
    expect((await listHarvests(hiveId))[0].note).toBe('πρώτο μέλι');
    const error = await createHarvest(hiveId, {
      harvestedOn: '2026-08-02',
      kilograms: 9,
      note: 'α'.repeat(501),
    }).catch((err: unknown) => err);
    expect(error).toMatchObject({ field: 'note', messageKey: 'validation.noteLength' });
  });
});
