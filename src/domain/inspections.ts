import { desc, eq } from 'drizzle-orm';
import { db } from '@/db/client';
import * as schema from '@/db/schema';
import { NotFoundError } from '@/domain/errors';
import { getHive } from '@/domain/hives';
import { isUuid } from '@/domain/ids';
import { type InspectionInput, inspectionInputSchema, parseOrThrow } from '@/domain/schemas';

export type Inspection = InspectionInput & { id: string; hiveId: string };

const columns = {
  id: schema.inspections.id,
  hiveId: schema.inspections.hiveId,
  inspectedOn: schema.inspections.inspectedOn,
  populationFrames: schema.inspections.populationFrames,
  broodFrames: schema.inspections.broodFrames,
  foodSupply: schema.inspections.foodSupply,
  emptyFrames: schema.inspections.emptyFrames,
  queenAge: schema.inspections.queenAge,
  note: schema.inspections.note,
};

// The inspections of one hive, the newest first. An unknown hive has none.
export async function listInspections(hiveId: string): Promise<Inspection[]> {
  if (!isUuid(hiveId)) return [];
  return db
    .select(columns)
    .from(schema.inspections)
    .where(eq(schema.inspections.hiveId, hiveId))
    .orderBy(desc(schema.inspections.inspectedOn), desc(schema.inspections.createdAt));
}

export async function getInspection(id: string): Promise<Inspection | null> {
  if (!isUuid(id)) return null;
  const [row] = await db.select(columns).from(schema.inspections).where(eq(schema.inspections.id, id));
  return row ?? null;
}

export async function createInspection(hiveId: string, input: unknown): Promise<Inspection> {
  const parsed = parseOrThrow(inspectionInputSchema, input);
  if (!(await getHive(hiveId))) throw new NotFoundError();
  const [row] = await db
    .insert(schema.inspections)
    .values({ ...parsed, hiveId })
    .returning(columns);
  return row;
}

export async function updateInspection(id: string, input: unknown): Promise<Inspection> {
  const parsed = parseOrThrow(inspectionInputSchema, input);
  if (!isUuid(id)) throw new NotFoundError();
  const [row] = await db
    .update(schema.inspections)
    .set({ ...parsed, updatedAt: new Date() })
    .where(eq(schema.inspections.id, id))
    .returning(columns);
  if (!row) throw new NotFoundError();
  return row;
}

export async function deleteInspection(id: string): Promise<void> {
  if (!isUuid(id)) throw new NotFoundError();
  const deleted = await db
    .delete(schema.inspections)
    .where(eq(schema.inspections.id, id))
    .returning({ id: schema.inspections.id });
  if (deleted.length === 0) throw new NotFoundError();
}
