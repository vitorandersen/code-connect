import {
  NotFoundException,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import type { Database } from '../database/database.js';
import { posts, users } from '../database/schema.js';
import { createTestDatabase } from '../database/testing.js';
import { PostsService } from './posts.service.js';

const MISSING_ID = '00000000-0000-4000-8000-000000000000';
const page = { page: 1, limit: 12 };

describe('PostsService', () => {
  let db: Database;
  let service: PostsService;
  let ada: string;
  let bob: string;

  const user = async (name: string) => {
    const [row] = await db
      .insert(users)
      .values({
        name,
        email: `${name.toLowerCase()}@example.com`,
        passwordHash: 'x',
      })
      .returning();
    return row.id;
  };

  let clock = Date.UTC(2026, 0, 1);
  const post = async (
    title: string,
    extra: Partial<typeof posts.$inferInsert> = {},
  ) => {
    const [row] = await db
      .insert(posts)
      .values({
        authorId: ada,
        title,
        body: 'Descrição',
        code: 'const x = 1',
        createdAt: new Date((clock += 60_000)),
        ...extra,
      })
      .returning();
    return row.id;
  };

  const list = (
    query: {
      q?: string;
      sort?: '-createdAt' | '-likes';
      page?: number;
      limit?: number;
    } = {},
    viewer?: string,
  ) => service.list({ sort: '-createdAt', ...page, ...query }, viewer);
  const titles = async (...args: Parameters<typeof list>) =>
    (await list(...args)).items.map((p) => p.title);

  beforeEach(async () => {
    db = await createTestDatabase();
    service = new PostsService(db);
    ada = await user('Ada');
    bob = await user('Bob');
  });

  describe('list', () => {
    it('returns the newest posts first with pagination metadata', async () => {
      for (const title of ['A', 'B', 'C']) await post(title);

      const result = await list({ page: 2, limit: 2 });

      expect(result).toMatchObject({ total: 3, page: 2, limit: 2 });
      expect(result.items.map((p) => p.title)).toEqual(['A']);
      expect(await titles({ limit: 2 })).toEqual(['C', 'B']);
    });

    it('returns the author with a handle, the counts and no code', async () => {
      const id = await post('Post');
      await service.like(id, bob);
      await service.createComment(id, bob, { body: 'Oi' });

      const [item] = (await list()).items;

      expect(item).toMatchObject({
        id,
        title: 'Post',
        thumbnailUrl: null,
        author: { id: ada, name: 'Ada', handle: 'ada' },
        likes: 1,
        comments: 1,
        likedByMe: false,
      });
      expect(item).not.toHaveProperty('code');
    });

    it('sorts by likes with -likes', async () => {
      await post('Sem curtidas');
      const popular = await post('Popular');
      await post('Mais nova');
      await service.like(popular, ada);
      await service.like(popular, bob);

      expect((await titles({ sort: '-likes' }))[0]).toBe('Popular');
    });

    it('tells the viewer which posts they liked', async () => {
      const id = await post('Post');
      await service.like(id, bob);

      expect((await list({}, bob)).items[0].likedByMe).toBe(true);
      expect((await list({}, ada)).items[0].likedByMe).toBe(false);
    });

    describe('full-text search', () => {
      beforeEach(async () => {
        await post('Formulários acessíveis em React', {
          body: 'Como usar aria-describedby',
        });
        await post('Grid responsivo', { body: 'Layout com CSS Grid' });
        await post('Testes de componentes', {
          body: 'Testing Library',
          code: 'render(<Button />); screen.getByRole("button")',
        });
      });

      it('finds words in the title, the description and the code', async () => {
        expect(await titles({ q: 'responsivo' })).toEqual(['Grid responsivo']);
        expect(await titles({ q: 'describedby' })).toEqual([
          'Formulários acessíveis em React',
        ]);
        expect(await titles({ q: 'getByRole' })).toEqual([
          'Testes de componentes',
        ]);
      });

      it('matches prefixes, stemmed and unstemmed', async () => {
        expect(await titles({ q: 'reac' })).toEqual([
          'Formulários acessíveis em React',
        ]);
        expect(await titles({ q: 'acessív' })).toEqual([
          'Formulários acessíveis em React',
        ]);
        expect(await titles({ q: 'formulario' })).toEqual([]);
        expect(await titles({ q: 'formulários' })).toEqual([
          'Formulários acessíveis em React',
        ]);
      });

      it('requires every word and counts only the matches in total', async () => {
        const result = await list({ q: 'grid css' });
        expect(result.total).toBe(1);
        expect(await titles({ q: 'grid react' })).toEqual([]);
      });

      it('ranks title matches above description matches', async () => {
        await post('Dicas de CSS', { body: 'Seletores' });

        expect(await titles({ q: 'css' })).toEqual([
          'Dicas de CSS',
          'Grid responsivo',
        ]);
      });

      it('ignores operators and returns everything for a query with no words', async () => {
        expect(await titles({ q: "react & !'" })).toEqual([
          'Formulários acessíveis em React',
        ]);
        expect((await list({ q: '&|!' })).total).toBe(3);
      });
    });
  });

  describe('findOne', () => {
    it('returns the post with its code', async () => {
      const id = await post('Post', { code: 'console.log(1)' });

      await expect(service.findOne(id, ada)).resolves.toMatchObject({
        id,
        code: 'console.log(1)',
        likedByMe: false,
      });
    });

    it('throws NotFound for an unknown post', async () => {
      await expect(service.findOne(MISSING_ID)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('likes', () => {
    it('are idempotent both ways', async () => {
      const id = await post('Post');

      await service.like(id, bob);
      await service.like(id, bob);
      expect((await service.findOne(id, bob)).likes).toBe(1);

      await service.unlike(id, bob);
      await service.unlike(id, bob);
      expect(await service.findOne(id, bob)).toMatchObject({
        likes: 0,
        likedByMe: false,
      });
    });

    it('throw NotFound for an unknown post', async () => {
      await expect(service.like(MISSING_ID, bob)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      await expect(service.unlike(MISSING_ID, bob)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('throw Unauthorized when the user no longer exists', async () => {
      const id = await post('Post');
      await expect(service.like(id, MISSING_ID)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
    });
  });

  describe('comments', () => {
    it('lists top-level comments oldest first, each with its replies', async () => {
      const id = await post('Post');
      const first = await service.createComment(id, bob, { body: 'Primeiro' });
      await service.createComment(id, ada, { body: 'Segundo' });
      const reply = await service.createComment(id, ada, {
        body: 'Resposta',
        parentId: first.id,
      });

      const result = await service.listComments(id, page);

      expect(result.total).toBe(2);
      expect(result.items.map((c) => c.body)).toEqual(['Primeiro', 'Segundo']);
      expect(result.items[0].author).toMatchObject({ handle: 'bob' });
      expect(result.items[0].replies).toEqual([
        expect.objectContaining({
          id: reply.id,
          parentId: first.id,
          body: 'Resposta',
        }),
      ]);
      expect((await service.findOne(id)).comments).toBe(3);
    });

    it('attaches a reply to a reply to the top-level comment', async () => {
      const id = await post('Post');
      const root = await service.createComment(id, bob, { body: 'Raiz' });
      const reply = await service.createComment(id, ada, {
        body: 'R1',
        parentId: root.id,
      });

      const nested = await service.createComment(id, bob, {
        body: 'R2',
        parentId: reply.id,
      });

      expect(nested.parentId).toBe(root.id);
      expect(
        (await service.findComment(root.id)).replies.map((r) => r.body),
      ).toEqual(['R1', 'R2']);
    });

    it('rejects a parent from another post and unknown posts or parents', async () => {
      const id = await post('Post');
      const other = await post('Outro');
      const foreign = await service.createComment(other, bob, { body: 'x' });

      await expect(
        service.createComment(id, bob, { body: 'y', parentId: foreign.id }),
      ).rejects.toBeInstanceOf(UnprocessableEntityException);
      await expect(
        service.createComment(id, bob, { body: 'y', parentId: MISSING_ID }),
      ).rejects.toBeInstanceOf(NotFoundException);
      await expect(
        service.createComment(MISSING_ID, bob, { body: 'y' }),
      ).rejects.toBeInstanceOf(NotFoundException);
      await expect(
        service.listComments(MISSING_ID, page),
      ).rejects.toBeInstanceOf(NotFoundException);
      await expect(service.findComment(MISSING_ID)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});
