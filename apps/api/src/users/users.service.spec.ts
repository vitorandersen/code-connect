import { ConflictException } from '@nestjs/common';
import { verifyPassword } from '../common/password.js';
import { UsersService } from './users.service.js';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(() => {
    service = new UsersService();
  });

  it('creates a user with a normalized email and a hashed password', async () => {
    const user = await service.create({
      name: ' Ada ',
      email: ' Ada@Example.COM ',
      password: 'correct-horse',
    });

    expect(user).toMatchObject({ name: 'Ada', email: 'ada@example.com' });
    expect(user.id).toEqual(expect.any(String));
    expect(user.passwordHash).not.toContain('correct-horse');
    await expect(
      verifyPassword('correct-horse', user.passwordHash),
    ).resolves.toBe(true);
  });

  it('finds users by email (case-insensitive) and by id', async () => {
    const user = await service.create({
      name: 'Ada',
      email: 'ada@example.com',
      password: 'correct-horse',
    });

    expect(service.findByEmail('ADA@example.com')).toBe(user);
    expect(service.findById(user.id)).toBe(user);
    expect(service.findById('unknown')).toBeUndefined();
  });

  it('rejects a duplicate email with a ConflictException', async () => {
    await service.create({
      name: 'Ada',
      email: 'ada@example.com',
      password: 'correct-horse',
    });

    await expect(
      service.create({
        name: 'Other',
        email: 'ADA@example.com',
        password: 'another-pass',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
