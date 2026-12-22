import { expect, test } from '@playwright/test';
// The sign-in form is the same on both projects, so it is checked once, on desktop. Its attempts
// count against the five-a-minute sign-in limit, so the suite uses only these two.
test.skip(({ isMobile }) => isMobile, 'The sign-in form is checked once, on the desktop project.');

test('refuses a wrong password, then signs in with the right one', async ({ page }) => {
  await page.goto('/sign-in');
  await page.getByLabel('Κωδικός').fill('not-the-password-here');
  await page.getByRole('button', { name: 'Είσοδος' }).click();
  await expect(page.locator('#password-error')).toHaveText('Ο κωδικός δεν είναι σωστός.');

  await page.getByLabel('Κωδικός').fill(process.env.OWNER_PASSWORD ?? '');
  await page.getByRole('button', { name: 'Είσοδος' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { name: 'Τα μελίσσια μου' })).toBeVisible();
});

test('sends a visitor who is not signed in from the home page to sign-in', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/sign-in$/);
});
