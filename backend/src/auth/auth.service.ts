import {
  Inject,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { v7 as uuidv7 } from 'uuid';
import { KYSELY } from '../database/database.const';
import { Kysely, Transaction, Insertable } from 'kysely';
import type { DB, UserRole, Users, RefreshTokens } from '../database/database.types';
import { hashToken, verifyToken } from './utils/token-hash.util';
import { LoginPayload, RefreshTokenPayload, TokenPair, TokenPayload } from './auth.types';
import { RefreshTokensRepository } from '../database/repositories/refresh_tokens.repository';
import { UsersService } from '../feature/users/users.service';
import { PasswordHashUtil } from './utils/password-hash.util';
import { CreateUserInput } from '../feature/users/users.types';

@Injectable()
export class AuthService {
  constructor(
    @Inject(KYSELY) private readonly db: Kysely<DB>,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly rfRepo: RefreshTokensRepository,
    private readonly userService: UsersService,
    private readonly passwordHash: PasswordHashUtil
  ) { }

  async register(data: CreateUserInput): Promise<TokenPair> {
    const hashedPassword = await this.passwordHash.hash(data.password);
    const user: CreateUserInput = {
      ...data,
      password: hashedPassword
    }

    const newUser = await this.userService.createUser(user);

    if (!newUser) {
      throw new InternalServerErrorException('Failed to create user');
    }

    return await this.login({
      id: newUser.id,
      email: newUser.email,
      role: newUser.role as UserRole,
    } as LoginPayload)
  }

  async login(user: LoginPayload): Promise<TokenPair> {
    const familyId = uuidv7();
    return this.generateTokenPair(user, familyId);
  }

  async validateCredentials(email: string, password: string): Promise<LoginPayload> {
    const user = await this.userService.findAuthUserByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isValid = await this.passwordHash.verify(user.password, password);
    if (!isValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return {
      id: user.id,
      email: user.email,
      role: user.role
    }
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
      const stored = await this.rfRepo.findByIdForUpdate(payload.jti, tx);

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
        await this.rfRepo.revokeFamily(stored.family_id, tx);

        return { compromised: true as const };
      }

      await this.rfRepo.markAsUsed(stored.id, tx);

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

      const tokens = await this.generateTokenPair(loginDetails, stored.family_id, tx);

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

    await this.rfRepo.revokeFamily(stored.family_id);
  }

  async logoutAll(userId: string): Promise<void> {
    await this.rfRepo.revokeByUser(userId);
  }

  private async generateTokenPair(
    user: LoginPayload,
    familyId: string,
    tx: Transaction<DB> | Kysely<DB> = this.db
  ): Promise<TokenPair> {
    const tokenId = uuidv7();
    const { accessToken, refreshToken, expiresAt } = await this.signToken(user, familyId, tokenId);

    const hashSecret = this.config.getOrThrow<string>('TOKEN_HASH_SECRET');
    const data: Insertable<RefreshTokens> = {
      id: tokenId,
      user_id: user.id,
      family_id: familyId,
      token_hash: hashToken(refreshToken, hashSecret),
      expires_at: expiresAt,
    }
    await this.rfRepo.create(data, tx);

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