import { test, expect } from '../../fixtures';
import { buildTestUser } from '../../factories/testData';

test.describe('Registration', () => {
  test('shows validation errors on empty submit and unchecked terms', async ({ page, registerPage }) => {
    await registerPage.goto();
    await registerPage.submitButton.click();

    await expect(page.getByText('Username is required.')).toBeVisible();
    await expect(page.getByText('Email is required.')).toBeVisible();
    await expect(page.getByText('Password is required.')).toBeVisible();
    await expect(page.getByText('Please confirm your password.')).toBeVisible();
    await expect(registerPage.toast).toContainText('Please agree to the Terms & Privacy Policy.');
  });

  test('updates password strength meter as user types', async ({ page, registerPage }) => {
    await registerPage.goto();

    await registerPage.passwordInput.fill('abc');
    await expect(page.getByText('Weak')).toBeVisible();

    await registerPage.passwordInput.fill('abcdefgh');
    await expect(page.getByText('Weak')).toBeVisible();

    await registerPage.passwordInput.fill('Abcdefgh1');
    await expect(page.getByText('Good')).toBeVisible();

    await registerPage.passwordInput.fill('Abcdefgh1!');
    await expect(page.getByText('Strong')).toBeVisible();
  });

  test('registers a new account and redirects to home signed in', async ({ page, registerPage }) => {
    const user = buildTestUser();
    await registerPage.goto();
    await registerPage.register(user);

    await expect(page).toHaveURL('/');
    await expect(registerPage.toast).toContainText(`Welcome to Dino Blogs, @${user.username}!`);
    await expect(page.getByText(new RegExp(`Signed in as @${user.username}`))).toBeVisible();
  });

  test('shows conflict error when email already exists', async ({ registerPage, authApi }) => {
    const existing = buildTestUser();
    await authApi.register(existing);

    await registerPage.goto();
    await registerPage.register(buildTestUser({ email: existing.email }));

    await expect(registerPage.alertBanner).toBeVisible();
    await expect(registerPage.toast).toBeVisible();
  });
});