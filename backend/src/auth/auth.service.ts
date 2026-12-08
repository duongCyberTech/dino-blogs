import {
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { v7 as uuidv7 } from 'uuid';
import { KYSELY } from '../database/database.module';
import { Kysely } from 'kysely';
import type { DB, UserRole } from '../database/database.types';
import { hashToken, verifyToken } from './utils/token-hash.util';

export interface TokenPayload {
  sub: string;
  email: string;
  role: UserRole;
}

export interface RefreshTokenPayload {
  sub: string;
  jti: string;
  familyId: string;
}

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

interface LoginPayload {
  id: string,
  email: string,
  role: UserRole
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(KYSELY) private readonly db: Kysely<DB>,
    private readonly jwt: JwtService,
    private readonly config: ConfigService
  ) {}

  async login(user: LoginPayload): Promise<TokenPair> {}

  private async generateTokenPair(user: LoginPayload, familyId: string): Promise<TokenPair> { 
    const tokenId = uuidv7();
    const { accessToken, refreshToken, expiresAt } = await this.signToken(user, familyId, tokenId);

    const hashSecret = this.config.getOrThrow<string>('TOKEN_HASH_SECRET');
    await this.db
      .insertInto('refresh_tokens')
      .values({
        id: tokenId,
        user_id: user.id,
        family_id: familyId,
        token_hash: hashToken(refreshToken, hashSecret),
        expires_at: expiresAt,
      })
      .execute();

    return { accessToken, refreshToken };
  }

  private async signToken(
    user: LoginPayload,
    familyId: string,
    jti: string
  ) {
    const refreshTokenTtl = this.config.get<number>(('REFRESH_TOKEN_TTL')) ?? 7;
    const expiresAt = new Date(Date.now() + refreshTokenTtl * 24 * 3600 * 1000);

    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(
        { sub: user.id, email: user.email, role: user.role } satisfies TokenPayload,
        {
          secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
          expiresIn: '15m',
        },
      ),
      this.jwt.signAsync(
        { sub: user.id, jti, familyId } satisfies RefreshTokenPayload,
        {
          secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
          expiresIn: `${refreshTokenTtl}d`,
        },
      ),
    ]);

    return { accessToken, refreshToken, expiresAt };
  }
}