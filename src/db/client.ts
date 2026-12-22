import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

// One connection pool per process. In development, hot reloads would otherwise
// open a new pool on every edit, so the pool is kept on globalThis.
const globalForDb = globalThis as unknown as { apiaryPool?: Pool };

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set. Copy .env.example to .env.local.');
  }
  return new Pool({ connectionString, max: 10 });
}

const pool = globalForDb.apiaryPool ?? createPool();
if (process.env.NODE_ENV !== 'production') {
  globalForDb.apiaryPool = pool;
}

export const db = drizzle(pool, { schema });
export { pool };
