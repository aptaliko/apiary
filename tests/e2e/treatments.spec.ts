import { expect, test } from '@playwright/test';
import { insertHive } from '../helpers/db';
import { resetRecords, signInWithCookie } from '../helpers/e2e-owner';

let hiveId = '';

test.beforeEach(async ({ page, baseURL }) => {
  await resetRecords();
  hiveId = await insertHive({ name: '6' });
  await signInWithCookie(page, baseURL ?? 'http://localhost:3100');
});

test('records a varroa treatment with its date and type, lists it, edits it, and deletes it after a second tap', async ({
  page,
}) => {
  // The first visit to a page compiles it in the development server, which can take a while.
  test.setTimeout(120000);
  await page.goto(`/hives/${hiveId}?tab=treatments`);
  await page.getByRole('link', { name: 'Νέα θεραπεία' }).click();
  await page.getByLabel('Τύπος θεραπείας').fill('Αμιτραζ');
  await page.getByLabel('Σημείωση').fill('Δεύτερη δόση');
  await page.getByRole('button', { name: 'Αποθήκευση' }).click();

  await expect(page).toHaveURL(new RegExp(`/hives/${hiveId}\\?tab=treatments$`));
  const rows = page.locator('[data-treatment-row]');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('Αμιτραζ');
  await expect(rows.first()).toContainText('Δεύτερη δόση');

  await page.getByRole('link', { name: 'Επεξεργασία', exact: true }).click();
  await expect(page.getByLabel('Τύπος θεραπείας')).toBeVisible({ timeout: 60000 });
  await page.getByLabel('Τύπος θεραπείας').fill('Οξαλικό οξύ');
  await page.getByRole('button', { name: 'Αποθήκευση' }).click();
  await expect(rows.first()).toContainText('Οξαλικό οξύ');

  await page.getByRole('button', { name: 'Διαγραφή', exact: true }).click();
  await page.getByRole('button', { name: 'Επιβεβαίωση διαγραφής' }).click();
  await expect(rows).toHaveCount(0);
});

test('a treatment without a type is refused with the message and nothing is saved', async ({ page }) => {
  await page.goto(`/hives/${hiveId}/treatments/new`);
  await page.getByRole('button', { name: 'Αποθήκευση' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Ο τύπος θεραπείας' })).toHaveText(
    'Ο τύπος θεραπείας πρέπει να έχει από 1 έως 60 χαρακτήρες.',
  );
  await page.goto(`/hives/${hiveId}?tab=treatments`);
  await expect(page.locator('[data-treatment-row]')).toHaveCount(0);
});
