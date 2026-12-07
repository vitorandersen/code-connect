import { INestApplication } from '@nestjs/common';
import { getDrizzleToken } from '@nestjs/drizzle';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import type { Database } from './../src/database/database.js';
import { posts } from './../src/database/schema.js';
import { createTestDatabase } from './../src/database/testing.js';
import { setupSwagger } from './../src/swagger.js';

describe('Posts and comments (e2e)', () => {
  let app: INestApplication<App>;
  let db: Database;
  let token: string;
  let postId: string;

  beforeEach(async () => {
    db = await createTestDatabase();
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(getDrizzleToken())
      .useValue(db)
      .compile();

    app = moduleFixture.createNestApplication();
    setupSwagger(app);
    await app.init();

    const ada = {
      name: 'Ada',
      email: 'ada@example.com',
      password: 'correct-horse',
    };
    const { body: user } = await request(app.getHttpServer())
      .post('/users')
      .send(ada);
    ({ accessToken: token } = (
      await request(app.getHttpServer())
        .post('/sessions')
        .send({ email: ada.email, password: ada.password })
    ).body);
    [{ id: postId }] = await db
      .insert(posts)
      .values({
        authorId: user.id,
        title: 'Formulários acessíveis em React',
        body: 'Descrição',
        code: 'const x = 1',
      })
      .returning();
  });

  afterEach(async () => {
    await app.close();
  });

  const http = () => request(app.getHttpServer());
  const auth = { Authorization: '' };
  beforeEach(() => {
    auth.Authorization = `Bearer ${token}`;
  });

  it('GET /posts is public and searchable', async () => {
    const res = await http()
      .get('/posts?q=react&sort=-likes&page=1&limit=5')
      .expect(200);

    expect(res.body).toMatchObject({ total: 1, page: 1, limit: 5 });
    expect(res.body.items[0]).toMatchObject({
      id: postId,
      author: { handle: 'ada' },
      likedByMe: false,
      thumbnailUrl: null,
    });

    const none = await http().get('/posts?q=python').expect(200);
    expect(none.body.total).toBe(0);
  });

  it('GET /posts ignores an invalid token instead of failing', async () => {
    await http().get('/posts').set('Authorization', 'Bearer nope').expect(200);
  });

  it.each([
    '/posts?page=0',
    '/posts?limit=51',
    '/posts?sort=title',
    '/posts?unknown=1',
    '/posts/not-a-uuid',
  ])('GET %s is a 400', async (url) => {
    await http().get(url).expect(400);
  });

  it('GET /posts/:id returns the code, or 404', async () => {
    const found = await http().get(`/posts/${postId}`).expect(200);
    expect(found.body.code).toBe('const x = 1');
    await http().get('/posts/00000000-0000-4000-8000-000000000000').expect(404);
  });

  it('PUT and DELETE /posts/:id/like need a token and are idempotent', async () => {
    await http().put(`/posts/${postId}/like`).expect(401);
    await http().put(`/posts/${postId}/like`).set(auth).expect(204);
    await http().put(`/posts/${postId}/like`).set(auth).expect(204);

    const liked = await http().get(`/posts/${postId}`).set(auth).expect(200);
    expect(liked.body).toMatchObject({ likes: 1, likedByMe: true });

    await http().delete(`/posts/${postId}/like`).expect(401);
    await http().delete(`/posts/${postId}/like`).set(auth).expect(204);
    await http().delete(`/posts/${postId}/like`).set(auth).expect(204);
  });

  it('POST /posts/:id/comments creates a comment with a Location', async () => {
    await http()
      .post(`/posts/${postId}/comments`)
      .send({ body: 'Oi' })
      .expect(401);

    const res = await http()
      .post(`/posts/${postId}/comments`)
      .set(auth)
      .send({ body: '  Muito bom!  ' })
      .expect(201);

    expect(res.body).toMatchObject({
      body: 'Muito bom!',
      parentId: null,
      replies: [],
    });
    expect(res.headers.location).toBe(`/comments/${res.body.id}`);
    await http().get(res.headers.location).expect(200);

    const reply = await http()
      .post(`/posts/${postId}/comments`)
      .set(auth)
      .send({ body: 'Valeu', parentId: res.body.id })
      .expect(201);
    expect(reply.body.parentId).toBe(res.body.id);

    const list = await http().get(`/posts/${postId}/comments`).expect(200);
    expect(list.body).toMatchObject({ total: 1, page: 1, limit: 12 });
    expect(list.body.items[0].replies).toHaveLength(1);
  });

  it.each([
    {},
    { body: '   ' },
    { body: 'x'.repeat(1001) },
    { body: 'x', parentId: 'nope' },
  ])('POST /posts/:id/comments rejects %j with 400', async (body) => {
    await http()
      .post(`/posts/${postId}/comments`)
      .set(auth)
      .send(body)
      .expect(400);
  });

  it('documents the posts routes and schemas', async () => {
    const { body } = await http().get('/docs-json').expect(200);

    expect(Object.keys(body.paths)).toEqual(
      expect.arrayContaining([
        '/posts',
        '/posts/{id}',
        '/posts/{id}/like',
        '/posts/{id}/comments',
        '/comments/{id}',
      ]),
    );
    expect(body.components.schemas).toHaveProperty('PostPageDto');
    expect(body.components.schemas).toHaveProperty('CommentDto');
  });
});
