import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthGuard } from './auth.guard.js';

function contextWith(authorization?: string) {
  const request: Record<string, unknown> = {
    headers: authorization ? { authorization } : {},
  };
  const context = {
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
  return { context, request };
}

describe('AuthGuard', () => {
  const jwtService = new JwtService({ secret: 'test-secret' });
  const guard = new AuthGuard(jwtService);

  it('rejects a request without an Authorization header', async () => {
    const { context } = contextWith();

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('rejects a scheme other than Bearer', async () => {
    const token = await jwtService.signAsync({ sub: '1', email: 'a@b.co' });
    const { context } = contextWith(`Basic ${token}`);

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('rejects a token signed with another secret', async () => {
    const forged = await new JwtService({ secret: 'other' }).signAsync({
      sub: '1',
      email: 'a@b.co',
    });
    const { context } = contextWith(`Bearer ${forged}`);

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('accepts a valid token and attaches its payload to the request', async () => {
    const token = await jwtService.signAsync({ sub: '1', email: 'a@b.co' });
    const { context, request } = contextWith(`Bearer ${token}`);

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request.user).toMatchObject({ sub: '1', email: 'a@b.co' });
  });
});
