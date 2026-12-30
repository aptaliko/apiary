import { desc, eq } from 'drizzle-orm';
import { db } from '@/db/client';
import * as schema from '@/db/schema';
import { NotFoundError } from '@/domain/errors';
import { getHive } from '@/domain/hives';
import { isUuid } from '@/domain/ids';
import { type HarvestInput, harvestInputSchema, parseOrThrow } from '@/domain/schemas';

export type Harvest = HarvestInput & { id: string; hiveId: string };

const columns = {
  id: schema.harvests.id,
  hiveId: schema.harvests.hiveId,
  harvestedOn: schema.harvests.harvestedOn,
  kilograms: schema.harvests.kilograms,
  note: schema.harvests.note,
};

// The harvests of one hive, the newest first. An unknown hive has none.
export async function listHarvests(hiveId: string): Promise<Harvest[]> {
  if (!isUuid(hiveId)) return [];
  return db
    .select(columns)
    .from(schema.harvests)
    .where(eq(schema.harvests.hiveId, hiveId))
    .orderBy(desc(schema.harvests.harvestedOn), desc(schema.harvests.createdAt));
}

export async function getHarvest(id: string): Promise<Harvest | null> {
  if (!isUuid(id)) return null;
  const [row] = await db.select(columns).from(schema.harvests).where(eq(schema.harvests.id, id));
  return row ?? null;
}

export async function createHarvest(hiveId: string, input: unknown): Promise<Harvest> {
  const parsed = parseOrThrow(harvestInputSchema, input);
  if (!(await getHive(hiveId))) throw new NotFoundError();
  const [row] = await db
    .insert(schema.harvests)
    .values({ ...parsed, hiveId })
    .returning(columns);
  return row;
}

export async function updateHarvest(id: string, input: unknown): Promise<Harvest> {
  const parsed = parseOrThrow(harvestInputSchema, input);
  if (!isUuid(id)) throw new NotFoundError();
  const [row] = await db
    .update(schema.harvests)
    .set({ ...parsed, updatedAt: new Date() })
    .where(eq(schema.harvests.id, id))
    .returning(columns);
  if (!row) throw new NotFoundError();
  return row;
}

export async function deleteHarvest(id: string): Promise<void> {
  if (!isUuid(id)) throw new NotFoundError();
  const deleted = await db
    .delete(schema.harvests)
    .where(eq(schema.harvests.id, id))
    .returning({ id: schema.harvests.id });
  if (deleted.length === 0) throw new NotFoundError();
}
