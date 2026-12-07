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
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {}

  async login(user: LoginPayload): Promise<TokenPair> {}
}