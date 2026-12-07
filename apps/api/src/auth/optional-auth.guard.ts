import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { bearerToken } from './auth.guard.js';
import type { JwtPayload } from './jwt-payload.js';

export type MaybeAuthenticatedRequest = Request & { user?: JwtPayload };

/**
 * For public routes that personalize their answer for a logged-in user (e.g.
 * `likedByMe`). A valid Bearer token sets `request.user`; a missing, invalid
 * or expired one lets the request through as anonymous instead of failing,
 * so a stale token never locks a visitor out of public content.
 */
@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<MaybeAuthenticatedRequest>();
    const token = bearerToken(request);
    if (token) {
      try {
        request.user = await this.jwtService.verifyAsync<JwtPayload>(token);
      } catch {
        request.user = undefined;
      }
    }
    return true;
  }
}
