import { expect, test } from '@playwright/test';
import { insertHive } from '../helpers/db';
import { resetRecords, signInWithCookie } from '../helpers/e2e-owner';

let hiveId = '';

test.beforeEach(async ({ page, baseURL }) => {
  await resetRecords();
  hiveId = await insertHive({ name: '5' });
  await signInWithCookie(page, baseURL ?? 'http://localhost:3100');
});

test('adds a harvest of nine kilograms with the buttons, then lists it', async ({ page }) => {
  await page.goto(`/hives/${hiveId}?tab=harvests`);
  await page.getByRole('link', { name: 'Νέος τρύγος' }).click();

  const kilograms = page.getByRole('group', { name: 'Κιλά' });
  await kilograms.getByRole('button', { name: '+5' }).click();
  await kilograms.getByRole('button', { name: '+5' }).click();
  await kilograms.getByRole('button', { name: '-1' }).click();
  await expect(kilograms.locator('output')).toHaveText('9 κ.');
  await page.getByRole('button', { name: 'Αποθήκευση' }).click();

  await expect(page).toHaveURL(new RegExp(`/hives/${hiveId}\\?tab=harvests$`));
  const rows = page.locator('[data-harvest-row]');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('9 κ.');
});

test('edits a harvest to fourteen kilograms, then deletes it after a second tap', async ({ page }) => {
  await page.goto(`/hives/${hiveId}/harvests/new`);
  const kilograms = page.getByRole('group', { name: 'Κιλά' });
  await kilograms.getByRole('button', { name: '+5' }).click();
  await kilograms.getByRole('button', { name: '+5' }).click();
  await kilograms.getByRole('button', { name: '-1' }).click();
  await page.getByRole('button', { name: 'Αποθήκευση' }).click();
  await expect(page).toHaveURL(new RegExp(`/hives/${hiveId}\\?tab=harvests$`));

  await page.getByRole('link', { name: 'Επεξεργασία', exact: true }).click();
  await page.getByRole('group', { name: 'Κιλά' }).getByRole('button', { name: '+5' }).click();
  await expect(page.getByRole('group', { name: 'Κιλά' }).locator('output')).toHaveText('14 κ.');
  await page.getByRole('button', { name: 'Αποθήκευση' }).click();
  await expect(page.locator('[data-harvest-row]').first()).toContainText('14 κ.');

  await page.getByRole('button', { name: 'Διαγραφή', exact: true }).click();
  await page.getByRole('button', { name: 'Επιβεβαίωση διαγραφής' }).click();
  await expect(page.locator('[data-harvest-row]')).toHaveCount(0);
});
