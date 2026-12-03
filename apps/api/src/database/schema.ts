import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

// Columns are camelCase here and snake_case in the database: the Drizzle
// instance and drizzle.config.ts both use `casing: 'snake_case'`.
export const users = pgTable('users', {
  id: uuid().primaryKey().defaultRandom(),
  name: text().notNull(),
  email: text().notNull().unique(),
  passwordHash: text().notNull(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});
