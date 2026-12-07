import { ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { OptionalAuthGuard } from './optional-auth.guard.js';

function contextWith(authorization?: string) {
  const request: Record<string, unknown> = {
    headers: authorization ? { authorization } : {},
  };
  const context = {
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
  return { context, request };
}

describe('OptionalAuthGuard', () => {
  const jwtService = new JwtService({ secret: 'test-secret' });
  const guard = new OptionalAuthGuard(jwtService);

  it('lets an anonymous request through without a user', async () => {
    const { context, request } = contextWith();

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request.user).toBeUndefined();
  });

  it('attaches the payload of a valid token', async () => {
    const token = await jwtService.signAsync({ sub: '1', email: 'a@b.co' });
    const { context, request } = contextWith(`Bearer ${token}`);

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request.user).toMatchObject({ sub: '1', email: 'a@b.co' });
  });

  it('treats an invalid token as anonymous instead of failing', async () => {
    const forged = await new JwtService({ secret: 'other' }).signAsync({
      sub: '1',
      email: 'a@b.co',
    });
    const { context, request } = contextWith(`Bearer ${forged}`);

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request.user).toBeUndefined();
  });
});
