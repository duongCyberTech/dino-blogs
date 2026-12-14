import { apiRequest } from './client';

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
}

export interface AuthTokenResponse {
  accessToken: string;
}

export interface AuthUser {
  id: string;
  email: string;
  role: 'admin' | 'user';
  username?: string;
}

export function decodeJwtUser(accessToken: string): AuthUser | null {
  try {
    const parts = accessToken.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const json = atob(padded);
    const payload = JSON.parse(json) as { sub?: string; email?: string; role?: 'admin' | 'user' };
    if (!payload.sub || !payload.email || !payload.role) return null;
    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export function loginApi(payload: LoginPayload): Promise<AuthTokenResponse> {
  return apiRequest<AuthTokenResponse>('/auth/login', {
    method: 'POST',
    body: payload,
  });
}

export function registerApi(payload: RegisterPayload): Promise<AuthTokenResponse> {
  return apiRequest<AuthTokenResponse>('/auth/register', {
    method: 'POST',
    body: payload,
  });
}

let inFlightRefresh: Promise<AuthTokenResponse> | null = null;

export function refreshApi(): Promise<AuthTokenResponse> {
  if (!inFlightRefresh) {
    inFlightRefresh = apiRequest<AuthTokenResponse>('/auth/refresh', {
      method: 'POST',
    }).finally(() => {
      inFlightRefresh = null;
    });
  }
  return inFlightRefresh;
}
