import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { join } from 'node:path';
import type { Database } from './database.js';
import * as schema from './schema.js';

const migrationsFolder = join(import.meta.dirname, '..', '..', 'drizzle');

/**
 * An empty in-memory Postgres (PGlite) with the app's migrations applied, so
 * tests run against the real schema without a database server.
 */
export async function createTestDatabase(): Promise<Database> {
  const db = drizzle({ client: new PGlite(), schema, casing: 'snake_case' });
  await migrate(db, { migrationsFolder });
  return db;
}
