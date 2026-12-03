import { Module } from '@nestjs/common';
import { DrizzleModule } from '@nestjs/drizzle';
import { drizzle } from 'drizzle-orm/node-postgres';
import { databaseUrl } from './database.config.js';
import * as schema from './schema.js';

/**
 * Registers the Postgres database, injectable anywhere with `@InjectDrizzle()`.
 * The pool is closed on application shutdown.
 */
@Module({
  imports: [
    DrizzleModule.forRootAsync({
      useFactory: () => ({
        drizzle,
        connection: { connectionString: databaseUrl() },
        schema,
        casing: 'snake_case' as const,
      }),
    }),
  ],
})
export class DatabaseModule {}
