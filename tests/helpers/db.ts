import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { randomUUID } from 'node:crypto';
import { Pool } from 'pg';
import * as schema from '@/db/schema';

// Tests run against DATABASE_URL_TEST. tests/setup-env.ts points DATABASE_URL
// at the same database, so the application's own `db` client also writes to the
// test database while a test runs.
const url = process.env.DATABASE_URL_TEST;
if (!url) {
  throw new Error('DATABASE_URL_TEST is not set. Copy .env.example to .env.local.');
}

const pool = new Pool({ connectionString: url, max: 10 });

export const testDb = drizzle(pool, { schema });

export const TEST_TABLES = ['harvests', 'inspections', 'hives', 'session', 'account', 'verification', 'users'] as const;

// Empties every table the schema owns. Identity is not restarted: ids are UUIDs or random text.
export async function resetDb(): Promise<void> {
  const statement = sql.raw(`TRUNCATE ${TEST_TABLES.map((t) => `"${t}"`).join(', ')} CASCADE`);
  await testDb.execute(statement);
}

export async function closeTestDb(): Promise<void> {
  await pool.end();
}

// --- fixtures -------------------------------------------------------------

export async function insertHive(overrides: Partial<typeof schema.hives.$inferInsert> = {}): Promise<string> {
  const id = overrides.id ?? randomUUID();
  await testDb.insert(schema.hives).values({
    name: 'Κυψέλη 1',
    ...overrides,
    id,
  });
  return id;
}

export async function insertInspection(
  hiveId: string,
  overrides: Partial<typeof schema.inspections.$inferInsert> = {},
): Promise<string> {
  const id = overrides.id ?? randomUUID();
  await testDb.insert(schema.inspections).values({
    inspectedOn: '2026-12-01',
    populationFrames: 8,
    broodFrames: 4,
    foodSupply: 6,
    emptyFrames: 2,
    queenAge: 1,
    ...overrides,
    hiveId,
    id,
  });
  return id;
}

export async function insertHarvest(
  hiveId: string,
  overrides: Partial<typeof schema.harvests.$inferInsert> = {},
): Promise<string> {
  const id = overrides.id ?? randomUUID();
  await testDb.insert(schema.harvests).values({
    harvestedOn: '2026-12-01',
    kilograms: 12,
    ...overrides,
    hiveId,
    id,
  });
  return id;
}
