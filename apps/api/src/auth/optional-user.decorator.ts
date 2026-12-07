import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { MaybeAuthenticatedRequest } from './optional-auth.guard.js';
import type { JwtPayload } from './jwt-payload.js';

/** The token payload `OptionalAuthGuard` attached, or undefined if anonymous. */
export const OptionalUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): JwtPayload | undefined =>
    context.switchToHttp().getRequest<MaybeAuthenticatedRequest>().user,
);
