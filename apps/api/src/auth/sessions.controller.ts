import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import { CreateSessionDto } from './dto/create-session.dto.js';
import { SessionDto } from './dto/session.dto.js';

@ApiTags('sessions')
@Controller('sessions')
export class SessionsController {
  constructor(private readonly authService: AuthService) {}

  // 200, not 201: the session is a stateless JWT, nothing is stored on the
  // server that a Location header could point at.
  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Log in and get an access token (JWT)' })
  @ApiOkResponse({ type: SessionDto })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @ApiUnauthorizedResponse({ description: 'Invalid email or password' })
  create(@Body() { email, password }: CreateSessionDto): Promise<SessionDto> {
    return this.authService.signIn(email, password);
  }
}
