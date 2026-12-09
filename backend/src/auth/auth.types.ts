import type { UserRole } from '../database/database.types';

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

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface LoginPayload {
  id: string,
  email: string,
  role: UserRole
}