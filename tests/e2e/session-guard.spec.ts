import { expect, test } from '@playwright/test';
import { insertHive } from '../helpers/db';
import { resetRecords, signInWithCookie } from '../helpers/e2e-owner';

test.beforeEach(async () => {
  await resetRecords();
});

// A tab that is still open keeps the signed-in layout, so moving between pages is a client
// navigation. If the session has ended in the meantime (signed out elsewhere, or revoked by a
// password change), the next page must still refuse the visitor.
test('a page reached by client navigation after the session has ended sends the visitor to sign-in', async ({
  page,
  context,
  baseURL,
}) => {
  await insertHive({ name: 'Ιδιωτική' });
  await signInWithCookie(page, baseURL ?? 'http://localhost:3100');
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Ιδιωτική', exact: true })).toBeVisible();

  await context.clearCookies();
  await page.getByRole('link', { name: 'Ιδιωτική', exact: true }).click();

  await expect(page).toHaveURL(/\/sign-in$/);
});
