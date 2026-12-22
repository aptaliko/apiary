import { expect, test } from '@playwright/test';
import { closeTestDb, insertHive } from '../helpers/db';
import { resetRecords, signInWithCookie } from '../helpers/e2e-owner';

let hiveId = '';

test.beforeEach(async ({ page, baseURL }) => {
  await resetRecords();
  hiveId = await insertHive({ name: '3' });
  await signInWithCookie(page, baseURL ?? 'http://localhost:3100');
});

test.afterAll(async () => {
  await closeTestDb();
});

test('records an inspection by tapping the numbers, then lists it', async ({ page }) => {
  await page.goto(`/hives/${hiveId}`);
  await page.getByRole('link', { name: 'Νέος έλεγχος' }).click();
  await page.getByRole('group', { name: 'Πλαίσια πληθυσμού' }).getByRole('button', { name: '12', exact: true }).click();
  await page.getByRole('group', { name: 'Πλαίσια γόνου' }).getByRole('button', { name: '4', exact: true }).click();
  await page.getByRole('button', { name: 'Αποθήκευση' }).click();

  await expect(page).toHaveURL(new RegExp(`/hives/${hiveId}\\?tab=inspections$`));
  const rows = page.locator('[data-inspection-row]');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('12');
  await expect(rows.first()).toContainText('4');
});

test('a double tap on Save creates exactly one inspection', async ({ page }) => {
  await page.goto(`/hives/${hiveId}/inspections/new`);
  await page.getByRole('group', { name: 'Πλαίσια πληθυσμού' }).getByRole('button', { name: '9', exact: true }).click();
  // Two clicks in the same tick: the second arrives before React re-renders the disabled button.
  await page.evaluate(() => {
    const save = [...document.querySelectorAll('button')].find((b) => b.textContent === 'Αποθήκευση');
    save?.click();
    save?.click();
  });

  await expect(page).toHaveURL(new RegExp(`/hives/${hiveId}\\?tab=inspections$`));
  await page.waitForTimeout(1000);
  await expect(page.locator('[data-inspection-row]')).toHaveCount(1);
});

test('edits an inspection and deletes it after a second tap', async ({ page }) => {
  await page.goto(`/hives/${hiveId}/inspections/new`);
  await page.getByRole('group', { name: 'Πλαίσια πληθυσμού' }).getByRole('button', { name: '7', exact: true }).click();
  await page.getByRole('button', { name: 'Αποθήκευση' }).click();
  await expect(page).toHaveURL(new RegExp(`/hives/${hiveId}\\?tab=inspections$`));

  await page.getByRole('link', { name: 'Επεξεργασία' }).click();
  await page.getByRole('group', { name: 'Πλαίσια πληθυσμού' }).getByRole('button', { name: '15', exact: true }).click();
  await page.getByRole('button', { name: 'Αποθήκευση' }).click();
  await expect(page.locator('[data-inspection-row]').first()).toContainText('15');

  await page.getByRole('button', { name: 'Διαγραφή', exact: true }).click();
  await page.getByRole('button', { name: 'Επιβεβαίωση διαγραφής' }).click();
  await expect(page.locator('[data-inspection-row]')).toHaveCount(0);
});
