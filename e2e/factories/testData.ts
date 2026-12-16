import crypto from 'node:crypto';

export interface TestUser {
  username: string;
  email: string;
  password: string;
}

export function buildTestUser(overrides: Partial<TestUser> = {}): TestUser {
  const suffix = crypto.randomBytes(4).toString('hex');
  return {
    username: `dino_${suffix}`,
    email: `dino_${suffix}@example.com`,
    password: 'Password123!',
    ...overrides,
  };
}