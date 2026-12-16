// frontend/e2e/fixtures/index.ts
import { test as base } from '@playwright/test';
import { AuthApi } from '../api/auth.api';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';

interface AppFixtures {
  loginPage: LoginPage;
  registerPage: RegisterPage;
  authApi: AuthApi;
}

export const test = base.extend<AppFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },
  authApi: async ({ request }, use) => {
    await use(new AuthApi(request));
  },
});

export { expect } from '@playwright/test';