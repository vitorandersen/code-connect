import { relations, sql, type SQL } from 'drizzle-orm';
import {
  customType,
  foreignKey,
  index,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

// Columns are camelCase here and snake_case in the database: the Drizzle
// instance and drizzle.config.ts both use `casing: 'snake_case'`.
export const users = pgTable('users', {
  id: uuid().primaryKey().defaultRandom(),
  name: text().notNull(),
  email: text().notNull().unique(),
  passwordHash: text().notNull(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

const tsvector = customType<{ data: string }>({
  dataType: () => 'tsvector',
});

export const posts = pgTable(
  'posts',
  {
    id: uuid().primaryKey().defaultRandom(),
    authorId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: text().notNull(),
    body: text().notNull(),
    code: text().notNull(),
    /** Null when the post has no image; the web app shows a placeholder. */
    thumbnailUrl: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    /**
     * Full-text search document, kept up to date by Postgres. Title weighs
     * most, then the description (both stemmed in Portuguese), then the code.
     * Code, title and description are also indexed unstemmed ('simple'), so
     * a prefix search like "acessib" still finds "acessibilidade". Code
     * punctuation becomes spaces first, or `screen.getByRole` would be read
     * as one host-name token and "getByRole" would not match it.
     */
    searchVector: tsvector().generatedAlwaysAs(
      (): SQL =>
        sql`setweight(to_tsvector('portuguese', ${posts.title}), 'A') || setweight(to_tsvector('portuguese', ${posts.body}), 'B') || setweight(to_tsvector('simple', regexp_replace(${posts.code}, '[^[:alnum:]_]+', ' ', 'g')), 'C') || setweight(to_tsvector('simple', ${posts.title} || ' ' || ${posts.body}), 'D')`,
    ),
  },
  (t) => [
    index('posts_search_vector_idx').using('gin', t.searchVector),
    index('posts_created_at_idx').on(t.createdAt),
    index('posts_author_id_idx').on(t.authorId),
  ],
);

export const postLikes = pgTable(
  'post_likes',
  {
    postId: uuid()
      .notNull()
      .references(() => posts.id, { onDelete: 'cascade' }),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.postId, t.userId] })],
);

export const comments = pgTable(
  'comments',
  {
    id: uuid().primaryKey().defaultRandom(),
    postId: uuid()
      .notNull()
      .references(() => posts.id, { onDelete: 'cascade' }),
    authorId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** Null for a top-level comment; replies are one level deep. */
    parentId: uuid(),
    body: text().notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    foreignKey({
      columns: [t.parentId],
      foreignColumns: [t.id],
      name: 'comments_parent_id_fk',
    }).onDelete('cascade'),
    index('comments_post_id_created_at_idx').on(t.postId, t.createdAt),
    index('comments_parent_id_idx').on(t.parentId),
  ],
);

export const usersRelations = relations(users, ({ many }) => ({
  posts: many(posts),
  comments: many(comments),
}));

export const postsRelations = relations(posts, ({ one, many }) => ({
  author: one(users, { fields: [posts.authorId], references: [users.id] }),
  likes: many(postLikes),
  comments: many(comments),
}));

export const postLikesRelations = relations(postLikes, ({ one }) => ({
  post: one(posts, { fields: [postLikes.postId], references: [posts.id] }),
  user: one(users, { fields: [postLikes.userId], references: [users.id] }),
}));

export const commentsRelations = relations(comments, ({ one }) => ({
  post: one(posts, { fields: [comments.postId], references: [posts.id] }),
  author: one(users, { fields: [comments.authorId], references: [users.id] }),
}));
