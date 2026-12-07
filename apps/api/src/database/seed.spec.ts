import { count, eq } from 'drizzle-orm';
import type { Database } from './database.js';
import { comments, postLikes, posts, users } from './schema.js';
import { SEED_USERS, seed } from './seed.js';
import { createTestDatabase } from './testing.js';

describe('seed', () => {
  let db: Database;

  beforeEach(async () => {
    db = await createTestDatabase();
  });

  const total = async (
    table: typeof users | typeof posts | typeof comments | typeof postLikes,
  ) => (await db.select({ n: count() }).from(table))[0].n;

  it('creates users, posts with and without thumbnails, likes and comments', async () => {
    const { posts: created } = await seed(db);

    expect(await total(users)).toBe(SEED_USERS.length);
    expect(await total(posts)).toBe(created);
    expect(await total(postLikes)).toBeGreaterThan(0);
    expect(await total(comments)).toBeGreaterThan(0);

    const thumbnails = (
      await db.select({ url: posts.thumbnailUrl }).from(posts)
    ).map((p) => p.url);
    expect(thumbnails).toContain(null);
    expect(thumbnails).toContain('/thumbnails/1.png');
  });

  it('can run again without duplicating anything', async () => {
    await seed(db);
    const before = await Promise.all(
      [users, posts, comments, postLikes].map(total),
    );

    await seed(db);

    expect(
      await Promise.all([users, posts, comments, postLikes].map(total)),
    ).toEqual(before);
  });

  it('keeps data that does not belong to the seeded users', async () => {
    const [other] = await db
      .insert(users)
      .values({ name: 'Ada', email: 'ada@example.com', passwordHash: 'x' })
      .returning();
    await db
      .insert(posts)
      .values({ authorId: other.id, title: 't', body: 'b', code: 'c' });

    await seed(db);

    const own = await db
      .select()
      .from(posts)
      .where(eq(posts.authorId, other.id));
    expect(own).toHaveLength(1);
  });
});
