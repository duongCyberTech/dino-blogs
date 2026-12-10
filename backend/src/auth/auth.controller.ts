import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Body
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import type { LoginPayload } from './auth.types';
import { LoginRequestDto, RegisterDto } from './auth.dto';

const REFRESH_COOKIE_NAME = 'refresh_token';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService
  ) { }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() payload: LoginRequestDto) {
    const user = await this.auth.validateCredentials(payload.email, payload.password);
    return await this.auth.login(user);
  }

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() data: RegisterDto) {
    return await this.auth.register(data);
  }
}