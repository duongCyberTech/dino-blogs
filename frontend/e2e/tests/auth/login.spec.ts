import { test, expect } from '../../fixtures';
import { buildTestUser } from '../../factories/testData';

test.describe('Login', () => {
  test('validates email format and required password', async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.emailInput.fill('not-an-email');
    await loginPage.submitButton.click();

    await expect(page.getByText('Please enter a valid email address.')).toBeVisible();
    await expect(page.getByText('Password is required.')).toBeVisible();
  });

  test('toggles password visibility and handles forgot password toast', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.passwordInput.fill('Secret123!');

    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    await loginPage.showPasswordButton.click();
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'text');

    await loginPage.forgotPasswordButton.click();
    await expect(loginPage.toast).toContainText('Password reset flow is pending Phase 2.');
  });

  test('rejects invalid credentials without leaving /login', async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login('nobody@example.com', 'WrongPass123!');

    await expect(page).toHaveURL('/login');
    await expect(loginPage.alertBanner).toBeVisible();
    await expect(loginPage.toast).toBeVisible();
  });

  test('signs in valid user and redirects to /topics', async ({ page, loginPage, authApi }) => {
    const user = buildTestUser();
    await authApi.register(user);

    await loginPage.goto();
    await loginPage.login(user.email, user.password);

    await expect(page).toHaveURL('/topics');
    await expect(loginPage.toast).toContainText(`Signed in as ${user.email}`);
    await expect(page.getByRole('heading', { name: 'Topics', exact: true })).toBeVisible();
  });
});