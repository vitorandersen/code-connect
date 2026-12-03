import { ConflictException } from '@nestjs/common';
import { verifyPassword } from '../common/password.js';
import { createTestDatabase } from '../database/testing.js';
import { UsersService } from './users.service.js';

describe('UsersService', () => {
  let service: UsersService;
  const ada = {
    name: 'Ada',
    email: 'ada@example.com',
    password: 'correct-horse',
  };

  beforeEach(async () => {
    service = new UsersService(await createTestDatabase());
  });

  it('creates a user with a normalized email and a hashed password', async () => {
    const user = await service.create({
      name: ' Ada ',
      email: ' Ada@Example.COM ',
      password: 'correct-horse',
    });

    expect(user).toMatchObject({ name: 'Ada', email: 'ada@example.com' });
    expect(user.id).toEqual(expect.any(String));
    expect(user.createdAt).toBeInstanceOf(Date);
    expect(user.passwordHash).not.toContain('correct-horse');
    await expect(
      verifyPassword('correct-horse', user.passwordHash),
    ).resolves.toBe(true);
  });

  it('finds users by email (case-insensitive) and by id', async () => {
    const user = await service.create(ada);

    await expect(service.findByEmail('ADA@example.com')).resolves.toEqual(user);
    await expect(service.findById(user.id)).resolves.toEqual(user);
  });

  it('returns undefined for unknown or malformed ids and unknown emails', async () => {
    await expect(
      service.findById('00000000-0000-4000-8000-000000000000'),
    ).resolves.toBeUndefined();
    await expect(service.findById('not-a-uuid')).resolves.toBeUndefined();
    await expect(
      service.findByEmail('nobody@example.com'),
    ).resolves.toBeUndefined();
  });

  it('rejects a duplicate email with a ConflictException', async () => {
    await service.create(ada);

    await expect(
      service.create({ ...ada, name: 'Other', email: 'ADA@example.com' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('lets only one of two concurrent sign-ups with the same email through', async () => {
    const results = await Promise.allSettled([
      service.create(ada),
      service.create({ ...ada, email: 'Ada@Example.com' }),
    ]);

    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    const [rejected] = results.filter((r) => r.status === 'rejected');
    expect(rejected.reason).toBeInstanceOf(ConflictException);
  });
});
