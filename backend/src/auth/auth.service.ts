import {
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { v7 as uuidv7 } from 'uuid';
import { KYSELY } from '../database/database.module';
import { Kysely, Transaction } from 'kysely';
import type { DB, UserRole } from '../database/database.types';
import { hashToken, verifyToken } from './utils/token-hash.util';
import { LoginPayload, RefreshTokenPayload, TokenPair, TokenPayload } from './auth.types';

@Injectable()
export class AuthService {
  constructor(
    @Inject(KYSELY) private readonly db: Kysely<DB>,
    private readonly jwt: JwtService,
    private readonly config: ConfigService
  ) { }

  async login(user: LoginPayload): Promise<TokenPair> {
    const familyId = uuidv7();
    return this.generateTokenPair(user, familyId);
  }

  async validateCredentials() {

  }

  async refresh(refreshToken: string): Promise<TokenPair> {
    let payload: RefreshTokenPayload;
    try {
      payload = await this.jwt.verifyAsync<RefreshTokenPayload>(
        refreshToken, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
      }
      )
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const hashSecret = this.config.getOrThrow<string>('TOKEN_HASH_SECRET');
    const res = await this.db.transaction().execute(async tx => {
      const stored = await tx.selectFrom('refresh_tokens')
        .selectAll()
        .where('id', '=', payload.jti)
        .forUpdate()
        .executeTakeFirst()

      if (
        !stored ||
        stored.user_id !== payload.sub ||
        !verifyToken(refreshToken, stored.token_hash, hashSecret) ||
        stored.family_id !== payload.familyId
      ) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      if (stored.expires_at <= new Date()) {
        throw new UnauthorizedException('Refresh token expired');
      }

      if (stored.used_at !== null || stored.revoked_at !== null) {
        await tx.updateTable('refresh_tokens')
          .set({ revoked_at: new Date() })
          .where('family_id', '=', stored.family_id)
          .where('revoked_at', 'is', null)
          .execute();

        return { compromised: true as const };
      }

      await tx.updateTable('refresh_tokens')
        .set({ used_at: new Date() })
        .where('id', '=', stored.id)
        .execute();

      const user = await tx.selectFrom('users')
        .selectAll()
        .where('id', '=', stored.user_id)
        .executeTakeFirst();

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      const loginDetails: LoginPayload = {
        id: user.id,
        email: user.email,
        role: user.role as UserRole,
      };

      const tokens = this.generateTokenPair(loginDetails, stored.family_id);

      return { compromised: false as const, tokens };
    });

    if (res.compromised) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    return res.tokens;
  }

  async logout(refreshToken: string): Promise<void> {
    const hashSecret = this.config.getOrThrow<string>('TOKEN_HASH_SECRET');

    const tokenHash = await hashToken(refreshToken, hashSecret);

    const stored = await this.db.selectFrom('refresh_tokens')
      .select(['family_id'])
      .where('token_hash', '=', tokenHash)
      .executeTakeFirst();

    if (!stored) return;

    await this.db.updateTable('refresh_tokens')
      .set({ revoked_at: new Date() })
      .where('family_id', '=', stored.family_id)
      .where('revoked_at', 'is', null)
      .execute();
  }

  async logoutAll(userId: string): Promise<void> {
    await this.db.updateTable('refresh_tokens')
      .set({ revoked_at: new Date() })
      .where('user_id', '=', userId)
      .where('revoked_at', 'is', null)
      .execute();
  }

  private async generateTokenPair(
    user: LoginPayload,
    familyId: string,
    tx: Transaction<DB> | Kysely<DB> = this.db
  ): Promise<TokenPair> {
    const tokenId = uuidv7();
    const { accessToken, refreshToken, expiresAt } = await this.signToken(user, familyId, tokenId);

    const hashSecret = this.config.getOrThrow<string>('TOKEN_HASH_SECRET');
    await tx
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