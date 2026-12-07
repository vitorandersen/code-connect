import { drizzle } from 'drizzle-orm/node-postgres';
import { databaseUrl } from './database.config.js';
import * as schema from './schema.js';
import { SEED_PASSWORD, SEED_USERS, seed } from './seed.js';

// `pnpm api db:seed`: fills the database at DATABASE_URL with demo data.
// Demo users with a published password must never reach production.
if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to seed: NODE_ENV is production.');
  process.exit(1);
}

const db = drizzle({
  connection: { connectionString: databaseUrl() },
  schema,
  casing: 'snake_case',
});

try {
  const { posts } = await seed(db);
  console.log(`Seeded ${SEED_USERS.length} users and ${posts} posts.`);
  console.log(
    `Log in as ${SEED_USERS.map(({ key }) => `${key}@codeconnect.dev`).join(', ')}`,
  );
  console.log(`Password: ${SEED_PASSWORD}`);
} finally {
  await db.$client.end();
}
