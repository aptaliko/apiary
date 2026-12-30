import { eq } from 'drizzle-orm';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import * as schema from '@/db/schema';
import { closeTestDb, insertHive, resetDb, testDb } from '../helpers/db';

const DAY = '2026-06-01';

function inspection(hiveId: string, overrides: Partial<typeof schema.inspections.$inferInsert> = {}) {
  return {
    hiveId,
    inspectedOn: DAY,
    populationFrames: 8,
    broodFrames: 5,
    foodSupply: 6,
    emptyFrames: 2,
    queenAge: 3,
    ...overrides,
  };
}

beforeEach(async () => {
  await resetDb();
});

afterAll(async () => {
  await closeTestDb();
});

describe('inspection number ranges', () => {
  it('rejects a population of 21 frames', async () => {
    const hiveId = await insertHive();
    await expect(
      testDb.insert(schema.inspections).values(inspection(hiveId, { populationFrames: 21 })),
    ).rejects.toThrow();
  });

  it('rejects a brood of -1 frames', async () => {
    const hiveId = await insertHive();
    await expect(testDb.insert(schema.inspections).values(inspection(hiveId, { broodFrames: -1 }))).rejects.toThrow();
  });

  it('accepts the largest value of every number, and 0', async () => {
    const hiveId = await insertHive();
    await testDb.insert(schema.inspections).values(
      inspection(hiveId, {
        populationFrames: 20,
        broodFrames: 0,
        foodSupply: 10,
        emptyFrames: 0,
        queenAge: 5,
      }),
    );
    const rows = await testDb.select().from(schema.inspections);
    expect(rows).toHaveLength(1);
  });
});

describe('harvest kilogram range', () => {
  it('rejects 201 kilograms', async () => {
    const hiveId = await insertHive();
    await expect(testDb.insert(schema.harvests).values({ hiveId, harvestedOn: DAY, kilograms: 201 })).rejects.toThrow();
  });

  it('accepts 200 kilograms', async () => {
    const hiveId = await insertHive();
    await testDb.insert(schema.harvests).values({ hiveId, harvestedOn: DAY, kilograms: 200 });
    const rows = await testDb.select().from(schema.harvests);
    expect(rows).toHaveLength(1);
  });
});

describe('cascading delete', () => {
  it('removes a hive together with its inspections and harvests', async () => {
    const hiveId = await insertHive();
    await testDb.insert(schema.inspections).values(inspection(hiveId));
    await testDb.insert(schema.harvests).values({ hiveId, harvestedOn: DAY, kilograms: 12 });

    await testDb.delete(schema.hives).where(eq(schema.hives.id, hiveId));

    expect(await testDb.select().from(schema.inspections)).toHaveLength(0);
    expect(await testDb.select().from(schema.harvests)).toHaveLength(0);
  });
});
