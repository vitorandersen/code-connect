import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { UsersModule } from '../users/users.module.js';
import { AuthService } from './auth.service.js';
import { ACCESS_TOKEN_TTL_SECONDS, jwtSecret } from './jwt.config.js';
import { SessionsController } from './sessions.controller.js';

@Module({
  imports: [
    UsersModule,
    // Global so AuthGuard can inject JwtService in any module.
    JwtModule.registerAsync({
      global: true,
      useFactory: () => ({
        secret: jwtSecret(),
        signOptions: { expiresIn: ACCESS_TOKEN_TTL_SECONDS },
      }),
    }),
  ],
  controllers: [SessionsController],
  providers: [AuthService],
})
export class AuthModule {}
