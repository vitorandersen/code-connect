import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import type * as schema from './schema.js';

/**
 * The app's Drizzle database. Typed on the Postgres core rather than one
 * driver, so node-postgres (the app) and PGlite (tests) both fit.
 */
export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;
