import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { NotFoundError, ValidationError } from '@/domain/errors';
import { createTreatment, deleteTreatment, listTreatments, updateTreatment } from '@/domain/treatments';
import { closeTestDb, insertHive, resetDb } from '../helpers/db';

const VALID = { treatedOn: '2026-07-10', treatmentType: 'Αμιτραζ' };

beforeEach(async () => {
  await resetDb();
});

afterAll(async () => {
  await closeTestDb();
});

describe('varroa treatment', () => {
  it('records a treatment with its date and type, newest first', async () => {
    const hiveId = await insertHive();
    await createTreatment(hiveId, VALID);
    await createTreatment(hiveId, { treatedOn: '2026-08-01', treatmentType: 'Οξαλικό οξύ' });
    const rows = await listTreatments(hiveId);
    expect(rows.map((row) => [row.treatedOn, row.treatmentType])).toEqual([
      ['2026-08-01', 'Οξαλικό οξύ'],
      ['2026-07-10', 'Αμιτραζ'],
    ]);
  });

  it('trims the type and refuses an empty one', async () => {
    const hiveId = await insertHive();
    await createTreatment(hiveId, { ...VALID, treatmentType: '   Αμιτραζ   ' });
    expect((await listTreatments(hiveId))[0].treatmentType).toBe('Αμιτραζ');
    const error = await createTreatment(hiveId, { ...VALID, treatmentType: '   ' }).catch((err: unknown) => err);
    expect(error).toMatchObject({ field: 'treatmentType', messageKey: 'validation.treatmentTypeLength' });
  });

  it('accepts a type of 60 characters and refuses 61', async () => {
    const hiveId = await insertHive();
    await createTreatment(hiveId, { ...VALID, treatmentType: 'α'.repeat(60) });
    const error = await createTreatment(hiveId, { ...VALID, treatmentType: 'α'.repeat(61) }).catch(
      (err: unknown) => err,
    );
    expect(error).toMatchObject({ field: 'treatmentType', messageKey: 'validation.treatmentTypeLength' });
  });

  it('refuses a date that does not exist', async () => {
    const hiveId = await insertHive();
    const error = await createTreatment(hiveId, { ...VALID, treatedOn: '2026-02-30' }).catch((err: unknown) => err);
    expect(error).toBeInstanceOf(ValidationError);
    expect(error).toMatchObject({ field: 'treatedOn', messageKey: 'validation.dateInvalid' });
  });

  it('changes and deletes a treatment; an unknown hive is not found', async () => {
    const hiveId = await insertHive();
    const created = await createTreatment(hiveId, VALID);
    const changed = await updateTreatment(created.id, { treatedOn: '2026-07-12', treatmentType: 'Οξαλικό οξύ' });
    expect(changed).toMatchObject({ treatedOn: '2026-07-12', treatmentType: 'Οξαλικό οξύ' });
    await deleteTreatment(created.id);
    expect(await listTreatments(hiveId)).toHaveLength(0);
    await expect(createTreatment('00000000-0000-4000-8000-000000000000', VALID)).rejects.toBeInstanceOf(NotFoundError);
  });
});
