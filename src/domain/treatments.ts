import { desc, eq } from 'drizzle-orm';
import { db } from '@/db/client';
import * as schema from '@/db/schema';
import { NotFoundError } from '@/domain/errors';
import { getHive } from '@/domain/hives';
import { isUuid } from '@/domain/ids';
import { parseOrThrow, type TreatmentDraft, type TreatmentInput, treatmentInputSchema } from '@/domain/schemas';

export type Treatment = TreatmentInput & { id: string; hiveId: string };

const columns = {
  id: schema.treatments.id,
  hiveId: schema.treatments.hiveId,
  treatedOn: schema.treatments.treatedOn,
  treatmentType: schema.treatments.treatmentType,
  note: schema.treatments.note,
};

// The varroa treatments of one hive, the newest first. An unknown hive has none.
export async function listTreatments(hiveId: string): Promise<Treatment[]> {
  if (!isUuid(hiveId)) return [];
  return db
    .select(columns)
    .from(schema.treatments)
    .where(eq(schema.treatments.hiveId, hiveId))
    .orderBy(desc(schema.treatments.treatedOn), desc(schema.treatments.createdAt));
}

export async function getTreatment(id: string): Promise<Treatment | null> {
  if (!isUuid(id)) return null;
  const [row] = await db.select(columns).from(schema.treatments).where(eq(schema.treatments.id, id));
  return row ?? null;
}

export async function createTreatment(hiveId: string, input: TreatmentDraft | unknown): Promise<Treatment> {
  const parsed = parseOrThrow(treatmentInputSchema, input);
  if (!(await getHive(hiveId))) throw new NotFoundError();
  const [row] = await db
    .insert(schema.treatments)
    .values({ ...parsed, hiveId })
    .returning(columns);
  return row;
}

export async function updateTreatment(id: string, input: TreatmentDraft | unknown): Promise<Treatment> {
  const parsed = parseOrThrow(treatmentInputSchema, input);
  if (!isUuid(id)) throw new NotFoundError();
  const [row] = await db
    .update(schema.treatments)
    .set({ ...parsed, updatedAt: new Date() })
    .where(eq(schema.treatments.id, id))
    .returning(columns);
  if (!row) throw new NotFoundError();
  return row;
}

export async function deleteTreatment(id: string): Promise<void> {
  if (!isUuid(id)) throw new NotFoundError();
  const deleted = await db
    .delete(schema.treatments)
    .where(eq(schema.treatments.id, id))
    .returning({ id: schema.treatments.id });
  if (deleted.length === 0) throw new NotFoundError();
}
