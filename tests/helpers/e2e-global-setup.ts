import { pool } from '@/db/client';
import { createOwner } from '@/lib/owner-account';
import { closeTestDb, resetDb } from './db';

// Runs once before the end-to-end run: empties the test database and creates the owner with
// OWNER_PASSWORD, so every test starts from the same known account.
export default async function globalSetup(): Promise<void> {
  const password = process.env.OWNER_PASSWORD;
  if (!password) throw new Error('OWNER_PASSWORD is not set. Set it in .env.local before the end-to-end run.');
  await resetDb();
  await createOwner(password);
  await closeTestDb();
  await pool.end();
}
