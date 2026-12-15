// frontend/e2e/pages/RegisterPage.ts
import type { Locator, Page } from '@playwright/test';
import type { TestUser } from '../factories/testData';

export class RegisterPage {
  readonly usernameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly termsCheckbox: Locator;
  readonly submitButton: Locator;
  readonly alertBanner: Locator;
  readonly toast: Locator;

  constructor(private readonly page: Page) {
    this.usernameInput = page.getByLabel('Username');
    this.emailInput = page.getByLabel('Email address');
    this.passwordInput = page.getByLabel('Password', { exact: true });
    this.confirmPasswordInput = page.getByLabel('Confirm password');
    this.termsCheckbox = page.getByRole('checkbox', { name: /terms of service/i });
    this.submitButton = page.getByRole('button', { name: 'Create Account' });
    this.alertBanner = page.getByRole('alert');
    this.toast = page.getByRole('status');
  }

  async goto() {
    await this.page.goto('/register');
  }

  async register(user: TestUser, acceptTerms = true) {
    await this.usernameInput.fill(user.username);
    await this.emailInput.fill(user.email);
    await this.passwordInput.fill(user.password);
    await this.confirmPasswordInput.fill(user.password);
    if (acceptTerms) {
      await this.termsCheckbox.check();
    }
    await this.submitButton.click();
  }
}