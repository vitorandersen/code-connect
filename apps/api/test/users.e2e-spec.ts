import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { getDrizzleToken } from '@nestjs/drizzle';
import { AppModule } from './../src/app.module.js';
import { createTestDatabase } from './../src/database/testing.js';
import { setupSwagger } from './../src/swagger.js';

describe('Users and sessions (e2e)', () => {
  let app: INestApplication<App>;
  const ada = {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    password: 'correct-horse',
  };

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      // An in-memory Postgres per test instead of the Compose database.
      .overrideProvider(getDrizzleToken())
      .useValue(await createTestDatabase())
      .compile();

    app = moduleFixture.createNestApplication();
    setupSwagger(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  const signUp = (body: object = ada) =>
    request(app.getHttpServer()).post('/users').send(body);
  const logIn = (body: object) =>
    request(app.getHttpServer()).post('/sessions').send(body);

  it('POST /users creates a user and returns it without the password', async () => {
    const res = await signUp().expect(201);

    expect(res.body).toEqual({
      id: expect.any(String),
      name: ada.name,
      email: ada.email,
      createdAt: expect.any(String),
    });
    expect(res.headers.location).toBe(`/users/${res.body.id}`);
  });

  it('POST /users returns 409 for an email already registered', async () => {
    await signUp().expect(201);

    await signUp({ ...ada, email: 'ADA@example.com' }).expect(409);
  });

  it('POST /users returns 400 for an invalid body', async () => {
    const res = await signUp({
      name: 'A',
      email: 'not-an-email',
      password: '123',
    }).expect(400);

    expect(res.body).toMatchObject({ statusCode: 400, error: 'Bad Request' });
    expect(res.body.message).toEqual(expect.any(Array));
  });

  it('POST /users returns 400 for unknown fields', async () => {
    await signUp({ ...ada, isAdmin: true }).expect(400);
  });

  it('POST /sessions returns a token for valid credentials', async () => {
    await signUp().expect(201);

    const res = await logIn({
      email: ada.email,
      password: ada.password,
    }).expect(200);

    expect(res.body).toEqual({
      accessToken: expect.any(String),
      tokenType: 'Bearer',
      expiresIn: 3600,
    });
  });

  it('POST /sessions returns 401 for a wrong password', async () => {
    await signUp().expect(201);

    await logIn({ email: ada.email, password: 'wrong-pass' }).expect(401);
  });

  it('GET /users/me returns 401 without a token', async () => {
    await request(app.getHttpServer()).get('/users/me').expect(401);
  });

  it('GET /users/me returns the logged-in user', async () => {
    const created = await signUp().expect(201);
    const session = await logIn({ email: ada.email, password: ada.password });

    const res = await request(app.getHttpServer())
      .get('/users/me')
      .set('Authorization', `Bearer ${session.body.accessToken}`)
      .expect(200);

    expect(res.body).toEqual(created.body);
  });

  it('GET /docs-json documents the endpoints and bearer auth', async () => {
    const res = await request(app.getHttpServer())
      .get('/docs-json')
      .expect(200);

    expect(Object.keys(res.body.paths)).toEqual(
      expect.arrayContaining(['/users', '/sessions', '/users/me']),
    );
    expect(res.body.components.securitySchemes.bearer).toMatchObject({
      type: 'http',
      scheme: 'bearer',
    });
    expect(res.body.components.schemas.CreateUserDto.required).toEqual(
      expect.arrayContaining(['name', 'email', 'password']),
    );
  });
});
