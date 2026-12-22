import { asc, eq } from 'drizzle-orm';
import { db } from '@/db/client';
import * as schema from '@/db/schema';
import { NotFoundError } from '@/domain/errors';
import { isUuid } from '@/domain/ids';
import { hiveNameSchema, parseOrThrow } from '@/domain/schemas';

export type Hive = { id: string; name: string; createdAt: Date };

const columns = { id: schema.hives.id, name: schema.hives.name, createdAt: schema.hives.createdAt };

export async function listHives(): Promise<Hive[]> {
  return db.select(columns).from(schema.hives).orderBy(asc(schema.hives.createdAt), asc(schema.hives.id));
}

// The hive with this id, or null when there is none (or the id is malformed).
export async function getHive(id: string): Promise<Hive | null> {
  if (!isUuid(id)) return null;
  const [row] = await db.select(columns).from(schema.hives).where(eq(schema.hives.id, id));
  return row ?? null;
}

export async function createHive(name: string): Promise<Hive> {
  const parsed = parseOrThrow(hiveNameSchema, name, 'name');
  const [row] = await db.insert(schema.hives).values({ name: parsed }).returning(columns);
  return row;
}

export async function renameHive(id: string, name: string): Promise<Hive> {
  const parsed = parseOrThrow(hiveNameSchema, name, 'name');
  if (!isUuid(id)) throw new NotFoundError();
  const [row] = await db
    .update(schema.hives)
    .set({ name: parsed, updatedAt: new Date() })
    .where(eq(schema.hives.id, id))
    .returning(columns);
  if (!row) throw new NotFoundError();
  return row;
}

// Deleting a hive deletes its inspections and harvests too (the database cascades).
export async function deleteHive(id: string): Promise<void> {
  if (!isUuid(id)) throw new NotFoundError();
  const deleted = await db.delete(schema.hives).where(eq(schema.hives.id, id)).returning({ id: schema.hives.id });
  if (deleted.length === 0) throw new NotFoundError();
}
