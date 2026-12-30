import { expect, test } from '@playwright/test';
import { insertHive } from '../helpers/db';
import { resetRecords, signInWithCookie } from '../helpers/e2e-owner';

let hiveId = '';

test.beforeEach(async ({ page, baseURL }) => {
  await resetRecords();
  hiveId = await insertHive({ name: '4' });
  await signInWithCookie(page, baseURL ?? 'http://localhost:3100');
});

test('an inspection keeps its note, shows it in the list, and offers it again for editing', async ({ page }) => {
  await page.goto(`/hives/${hiveId}/inspections/new`);
  await page.getByLabel('Σημείωση').fill('Βασίλισσα ήρεμη, πολλά αυγά');
  await page.getByRole('button', { name: 'Αποθήκευση' }).click();

  await expect(page).toHaveURL(new RegExp(`/hives/${hiveId}\\?tab=inspections$`));
  await expect(page.locator('[data-inspection-row]').first()).toContainText('Βασίλισσα ήρεμη, πολλά αυγά');

  await page.getByRole('link', { name: 'Επεξεργασία', exact: true }).click();
  await expect(page.getByLabel('Σημείωση')).toHaveValue('Βασίλισσα ήρεμη, πολλά αυγά');
});

test('a harvest keeps its note and shows it in the list', async ({ page }) => {
  await page.goto(`/hives/${hiveId}/harvests/new`);
  await page.getByLabel('Σημείωση').fill('Πρώτο μέλι της σεζόν');
  await page.getByRole('button', { name: 'Αποθήκευση' }).click();

  await expect(page).toHaveURL(new RegExp(`/hives/${hiveId}\\?tab=harvests$`));
  await expect(page.locator('[data-harvest-row]').first()).toContainText('Πρώτο μέλι της σεζόν');
});

test('a note of 501 characters is refused with the message, and nothing is saved', async ({ page }) => {
  await page.goto(`/hives/${hiveId}/inspections/new`);
  await page.getByLabel('Σημείωση').fill('α'.repeat(501));
  await page.getByRole('button', { name: 'Αποθήκευση' }).click();

  await expect(page.getByRole('alert').filter({ hasText: 'Η σημείωση' })).toHaveText(
    'Η σημείωση πρέπει να έχει έως 500 χαρακτήρες.',
  );
  await page.goto(`/hives/${hiveId}?tab=inspections`);
  await expect(page.locator('[data-inspection-row]')).toHaveCount(0);
});
