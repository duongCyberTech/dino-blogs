import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Body,
  Res,
  Req,
  UnauthorizedException
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginRequestDto, RegisterDto, LoginResponseDto } from './auth.dto';
import type { Response, Request } from 'express';

const REFRESH_COOKIE_NAME = 'refresh_token';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService
  ) { }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Sign in with email and password',
    description: 'Authenticates the user, returns a JWT access token, and sets an HttpOnly `refresh_token` cookie.',
  })
  @ApiOkResponse({ type: LoginResponseDto, description: 'Authenticated successfully' })
  @ApiBadRequestResponse({ description: 'Invalid request payload' })
  @ApiUnauthorizedResponse({ description: 'Invalid credentials' })
  async login(
    @Body() payload: LoginRequestDto,
    @Res({ passthrough: true }) res: Response
  ) {
    const user = await this.auth.validateCredentials(payload.email, payload.password);
    const { accessToken, refreshToken } = await this.auth.login(user);
    this.setRefreshCookie(res, refreshToken, payload.rememberMe ?? true)

    return { accessToken };
  }

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Register a new user account',
    description: 'Creates a new user, returns a JWT access token, and sets an HttpOnly `refresh_token` cookie.',
  })
  @ApiCreatedResponse({ type: LoginResponseDto, description: 'Account created successfully' })
  @ApiBadRequestResponse({ description: 'Invalid request payload' })
  @ApiConflictResponse({ description: 'Email or username already exists' })
  async register(
    @Body() data: RegisterDto,
    @Res({ passthrough: true }) res: Response
  ) {
    const tokens = await this.auth.register(data);
    this.setRefreshCookie(res, tokens.refreshToken, true);

    return { accessToken: tokens.accessToken };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiCookieAuth('refresh_token')
  @ApiOperation({
    summary: 'Refresh access token',
    description: 'Rotates the HttpOnly `refresh_token` cookie and returns a new JWT access token.',
  })
  @ApiOkResponse({ type: LoginResponseDto, description: 'Tokens refreshed successfully' })
  @ApiUnauthorizedResponse({ description: 'Missing, expired, invalid, or reused refresh token' })
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<LoginResponseDto> {
    const token = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    if (!token) {
      throw new UnauthorizedException('Missing refresh token');
    }

    try {
      const { accessToken, refreshToken } = await this.auth.refresh(token);
      this.setRefreshCookie(res, refreshToken);
      return { accessToken };
    } catch (err) {
      res.clearCookie(REFRESH_COOKIE_NAME, { path: '/auth' });
      throw err;
    }
  }

  private setRefreshCookie(res: Response, refreshToken: string, rememberMe = true) {
    const ttlDays = Number(this.config.get('REFRESH_TOKEN_TTL') ?? 7);
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/auth',
      ...(rememberMe ? { maxAge: ttlDays * 24 * 60 * 60 * 1000 } : {}),
    });
  }
}