import { test, expect } from '../../fixtures';
import { buildTestUser } from '../../factories/testData';

test.describe('Session & Refresh', () => {
  test('persists session across page reload via HttpOnly refresh cookie', async ({
    page,
    loginPage,
    authApi,
  }) => {
    const user = buildTestUser();
    await authApi.register(user);

    await loginPage.goto();
    await loginPage.login(user.email, user.password);
    await expect(page).toHaveURL('/topics');

    // Reload triggers bootstrap refreshSessionThunk() -> POST /auth/refresh
    const refreshResponse = page.waitForResponse(
      (res) => res.url().includes('/auth/refresh') && res.status() === 200,
    );
    await page.reload();
    await refreshResponse;

    await expect(page.getByRole('heading', { name: 'Topics', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
  });

  test('refreshes token manually on Home and signs out cleanly', async ({
    page,
    loginPage,
    authApi,
  }) => {
    const user = buildTestUser();
    await authApi.register(user);

    await loginPage.goto();
    await loginPage.login(user.email, user.password);
    await expect(page).toHaveURL('/topics');

    // Verify manual refresh on HomePlaceholder
    await page.goto('/');
    await page.getByRole('button', { name: 'Refresh Token' }).click();
    await expect(page.getByRole('status')).toContainText('Session refreshed via HttpOnly cookie.');

    // Navigate back to Topics and Sign out via AppLayout header
    await page.goto('/topics');
    await page.getByRole('button', { name: 'Sign out' }).click();

    await expect(page).toHaveURL('/login');
    await expect(page.getByRole('status')).toContainText('Signed out locally.');

    // Visiting /topics while signed out shows the auth gate
    await page.goto('/topics');
    await expect(page.getByRole('heading', { name: 'Sign in to browse Topics' })).toBeVisible();
  });
});