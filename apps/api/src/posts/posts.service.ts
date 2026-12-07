import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import {
  and,
  asc,
  count,
  desc,
  eq,
  inArray,
  isNull,
  sql,
  type SQL,
} from 'drizzle-orm';
import {
  postgresConstraint,
  postgresErrorCode,
} from '../common/postgres-error.js';
import type { Database } from '../database/database.js';
import { comments, postLikes, posts, users } from '../database/schema.js';
import { AuthorDto } from './dto/author.dto.js';
import {
  CommentDto,
  CommentPageDto,
  CommentReplyDto,
} from './dto/comment.dto.js';
import type { CreateCommentDto } from './dto/create-comment.dto.js';
import type { ListPostsQueryDto } from './dto/list-posts-query.dto.js';
import type { PaginationQueryDto } from './dto/pagination-query.dto.js';
import { PostDto, PostPageDto, PostSummaryDto } from './dto/post.dto.js';

const FOREIGN_KEY_VIOLATION = '23503';

/**
 * Turns free text into a tsquery that requires every word as a prefix. Each
 * word matches either the Portuguese-stemmed or the unstemmed lexemes of the
 * post, so "formulario" and "acessib" both work. Only letters, digits and `_`
 * survive, so the query text can't contain tsquery operators. Returns
 * undefined when nothing searchable is left.
 */
export function searchQuery(text: string | undefined): SQL | undefined {
  const words = (text ?? '')
    .toLowerCase()
    .split(/[^\p{L}\p{N}_]+/u)
    .filter(Boolean)
    .slice(0, 20);
  if (words.length === 0) return undefined;

  const terms = words.map((word) => {
    const prefix = `${word}:*`;
    return sql`(to_tsquery('portuguese', ${prefix}) || to_tsquery('simple', ${prefix}))`;
  });
  return sql`(${sql.join(terms, sql` && `)})`;
}

@Injectable()
export class PostsService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async list(
    { q, sort, page, limit }: ListPostsQueryDto,
    viewerId?: string,
  ): Promise<PostPageDto> {
    const query = searchQuery(q);
    const where = query ? sql`${posts.searchVector} @@ ${query}` : undefined;

    const order: SQL[] = [];
    if (query) order.push(desc(sql`ts_rank(${posts.searchVector}, ${query})`));
    if (sort === '-likes') order.push(desc(this.likesCount));
    order.push(desc(posts.createdAt), desc(posts.id));

    const [rows, [{ total }]] = await Promise.all([
      this.selectPosts(viewerId)
        .where(where)
        .orderBy(...order)
        .limit(limit)
        .offset((page - 1) * limit),
      this.db.select({ total: count() }).from(posts).where(where),
    ]);

    const dto = new PostPageDto();
    dto.items = rows.map((row) => toPostSummary(row));
    dto.total = total;
    dto.page = page;
    dto.limit = limit;
    return dto;
  }

  async findOne(id: string, viewerId?: string): Promise<PostDto> {
    const [row] = await this.selectPosts(viewerId)
      .where(eq(posts.id, id))
      .limit(1);
    if (!row) throw new NotFoundException('Post not found');

    const dto = Object.assign(new PostDto(), toPostSummary(row));
    dto.code = row.code;
    return dto;
  }

  /** Idempotent: liking twice keeps one like. */
  async like(postId: string, userId: string): Promise<void> {
    await this.assertPostExists(postId);
    try {
      await this.db
        .insert(postLikes)
        .values({ postId, userId })
        .onConflictDoNothing();
    } catch (error) {
      throw unknownUserOr(error);
    }
  }

  /** Idempotent: unliking a post that isn't liked is a no-op. */
  async unlike(postId: string, userId: string): Promise<void> {
    await this.assertPostExists(postId);
    await this.db
      .delete(postLikes)
      .where(and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)));
  }

  /** Top-level comments, oldest first, each with all of its replies. */
  async listComments(
    postId: string,
    { page, limit }: PaginationQueryDto,
  ): Promise<CommentPageDto> {
    await this.assertPostExists(postId);
    const topLevel = and(
      eq(comments.postId, postId),
      isNull(comments.parentId),
    );

    const [rows, [{ total }]] = await Promise.all([
      this.selectComments()
        .where(topLevel)
        .orderBy(asc(comments.createdAt), asc(comments.id))
        .limit(limit)
        .offset((page - 1) * limit),
      this.db.select({ total: count() }).from(comments).where(topLevel),
    ]);

    const replies =
      rows.length === 0
        ? []
        : await this.selectComments()
            .where(
              inArray(
                comments.parentId,
                rows.map((row) => row.id),
              ),
            )
            .orderBy(asc(comments.createdAt), asc(comments.id));

    const dto = new CommentPageDto();
    dto.items = rows.map((row) =>
      toComment(
        row,
        replies.filter((reply) => reply.parentId === row.id),
      ),
    );
    dto.total = total;
    dto.page = page;
    dto.limit = limit;
    return dto;
  }

  async findComment(id: string): Promise<CommentDto> {
    const [row] = await this.selectComments()
      .where(eq(comments.id, id))
      .limit(1);
    if (!row) throw new NotFoundException('Comment not found');

    const replies = row.parentId
      ? []
      : await this.selectComments()
          .where(eq(comments.parentId, row.id))
          .orderBy(asc(comments.createdAt), asc(comments.id));
    return toComment(row, replies);
  }

  async createComment(
    postId: string,
    authorId: string,
    { body, parentId }: CreateCommentDto,
  ): Promise<CommentDto> {
    await this.assertPostExists(postId);

    let rootId: string | null = null;
    if (parentId) {
      const [parent] = await this.db
        .select({ postId: comments.postId, parentId: comments.parentId })
        .from(comments)
        .where(eq(comments.id, parentId))
        .limit(1);
      if (!parent) throw new NotFoundException('Parent comment not found');
      if (parent.postId !== postId) {
        throw new UnprocessableEntityException(
          'Parent comment belongs to another post',
        );
      }
      // Threads are one level deep: a reply to a reply joins its thread.
      rootId = parent.parentId ?? parentId;
    }

    let id: string;
    try {
      [{ id }] = await this.db
        .insert(comments)
        .values({ postId, authorId, parentId: rootId, body: body.trim() })
        .returning({ id: comments.id });
    } catch (error) {
      throw unknownUserOr(error);
    }
    return this.findComment(id);
  }

  private get likesCount(): SQL<number> {
    return sql<number>`(select count(*) from ${postLikes} where ${postLikes.postId} = ${posts.id})`.mapWith(
      Number,
    );
  }

  private selectPosts(viewerId?: string) {
    const likedByMe = viewerId
      ? sql<boolean>`exists(select 1 from ${postLikes} where ${postLikes.postId} = ${posts.id} and ${postLikes.userId} = ${viewerId})`
      : sql<boolean>`false`;

    return this.db
      .select({
        id: posts.id,
        title: posts.title,
        body: posts.body,
        code: posts.code,
        thumbnailUrl: posts.thumbnailUrl,
        createdAt: posts.createdAt,
        author: { id: users.id, name: users.name, email: users.email },
        likes: this.likesCount,
        comments:
          sql<number>`(select count(*) from ${comments} where ${comments.postId} = ${posts.id})`.mapWith(
            Number,
          ),
        likedByMe: likedByMe.mapWith(Boolean),
      })
      .from(posts)
      .innerJoin(users, eq(users.id, posts.authorId))
      .$dynamic();
  }

  private selectComments() {
    return this.db
      .select({
        id: comments.id,
        postId: comments.postId,
        parentId: comments.parentId,
        body: comments.body,
        createdAt: comments.createdAt,
        author: { id: users.id, name: users.name, email: users.email },
      })
      .from(comments)
      .innerJoin(users, eq(users.id, comments.authorId))
      .$dynamic();
  }

  private async assertPostExists(id: string): Promise<void> {
    const [post] = await this.db
      .select({ id: posts.id })
      .from(posts)
      .where(eq(posts.id, id))
      .limit(1);
    if (!post) throw new NotFoundException('Post not found');
  }
}

type PostRow = Omit<PostSummaryDto, 'author'> & {
  author: { id: string; name: string; email: string };
};

function toPostSummary(row: PostRow): PostSummaryDto {
  const dto = new PostSummaryDto();
  dto.id = row.id;
  dto.title = row.title;
  dto.body = row.body;
  dto.thumbnailUrl = row.thumbnailUrl;
  dto.createdAt = row.createdAt;
  dto.author = AuthorDto.from(row.author);
  dto.likes = row.likes;
  dto.comments = row.comments;
  dto.likedByMe = row.likedByMe;
  return dto;
}

type CommentRow = Omit<CommentReplyDto, 'author'> & {
  author: { id: string; name: string; email: string };
};

function toReply(row: CommentRow): CommentReplyDto {
  const dto = new CommentReplyDto();
  dto.id = row.id;
  dto.postId = row.postId;
  dto.parentId = row.parentId;
  dto.body = row.body;
  dto.createdAt = row.createdAt;
  dto.author = AuthorDto.from(row.author);
  return dto;
}

function toComment(row: CommentRow, replies: CommentRow[]): CommentDto {
  const dto = Object.assign(new CommentDto(), toReply(row));
  dto.replies = replies.map(toReply);
  return dto;
}

/**
 * Maps a foreign-key failure on a write: the token can outlive its user (401),
 * and the post or parent can be deleted after it was checked (404).
 */
function unknownUserOr(error: unknown): unknown {
  if (postgresErrorCode(error) !== FOREIGN_KEY_VIOLATION) return error;
  return postgresConstraint(error)?.endsWith('_users_id_fk')
    ? new UnauthorizedException()
    : new NotFoundException('Post or comment not found');
}
