import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createTestDatabase } from '../database/testing.js';
import { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  const jwtService = new JwtService({ secret: 'test-secret' });
  let usersService: UsersService;
  let authService: AuthService;

  beforeEach(async () => {
    usersService = new UsersService(await createTestDatabase());
    authService = new AuthService(usersService, jwtService);
    await usersService.create({
      name: 'Ada',
      email: 'ada@example.com',
      password: 'correct-horse',
    });
  });

  it('returns a bearer token whose payload identifies the user', async () => {
    const session = await authService.signIn(
      'ADA@example.com',
      'correct-horse',
    );

    expect(session).toMatchObject({ tokenType: 'Bearer', expiresIn: 3600 });
    const payload = await jwtService.verifyAsync<{
      sub: string;
      email: string;
    }>(session.accessToken);
    const user = await usersService.findByEmail('ada@example.com');
    expect(payload.sub).toBe(user?.id);
    expect(payload.email).toBe('ada@example.com');
  });

  it('rejects a wrong password', async () => {
    await expect(
      authService.signIn('ada@example.com', 'wrong-pass'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects an unknown email', async () => {
    await expect(
      authService.signIn('nobody@example.com', 'correct-horse'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
