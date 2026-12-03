import { defineConfig } from 'drizzle-kit';
import { databaseUrl } from './src/database/database.config.js';

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/database/schema.ts',
  out: './drizzle',
  casing: 'snake_case',
  dbCredentials: { url: databaseUrl() },
});
