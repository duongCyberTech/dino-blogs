// frontend/e2e/pages/LoginPage.ts
import type { Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly rememberCheckbox: Locator;
  readonly forgotPasswordButton: Locator;
  readonly showPasswordButton: Locator;
  readonly submitButton: Locator;
  readonly alertBanner: Locator;
  readonly toast: Locator;

  constructor(private readonly page: Page) {
    this.emailInput = page.getByLabel('Email address');
    this.passwordInput = page.getByLabel('Password', { exact: true });
    this.rememberCheckbox = page.getByRole('checkbox', { name: /keep me signed in/i });
    this.forgotPasswordButton = page.getByRole('button', { name: 'Forgot password?' });
    this.showPasswordButton = page.getByRole('button', { name: /show password|hide password/i });
    this.submitButton = page.getByRole('button', { name: 'Sign In' });
    this.alertBanner = page.getByRole('alert');
    this.toast = page.getByRole('status');
  }

  async goto() {
    await this.page.goto('/login');
  }

  async login(email: string, password: string, rememberMe = true) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    if (!rememberMe) {
      await this.rememberCheckbox.uncheck();
    }
    await this.submitButton.click();
  }
}