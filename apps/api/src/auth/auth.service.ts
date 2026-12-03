import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { verifyPassword } from '../common/password.js';
import { UsersService } from '../users/users.service.js';
import type { SessionDto } from './dto/session.dto.js';
import type { JwtPayload } from './jwt-payload.js';
import { ACCESS_TOKEN_TTL_SECONDS } from './jwt.config.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async signIn(email: string, password: string): Promise<SessionDto> {
    const user = await this.usersService.findByEmail(email);
    // Same message for unknown email and wrong password, so the response
    // doesn't reveal which emails are registered.
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload: JwtPayload = { sub: user.id, email: user.email };
    return {
      accessToken: await this.jwtService.signAsync(payload),
      tokenType: 'Bearer',
      expiresIn: ACCESS_TOKEN_TTL_SECONDS,
    };
  }
}
