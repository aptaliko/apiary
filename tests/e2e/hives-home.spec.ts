import { expect, test } from '@playwright/test';
import { closeTestDb } from '../helpers/db';
import { resetRecords, signInWithCookie } from '../helpers/e2e-owner';

test.beforeEach(async ({ page, baseURL }) => {
  await resetRecords();
  await signInWithCookie(page, baseURL ?? 'http://localhost:3100');
});

test.afterAll(async () => {
  await closeTestDb();
});

test('shows the empty list with no hives', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Δεν υπάρχουν μελίσσια ακόμη.')).toBeVisible();
});

test('adds a hive named 007 and shows it as 007', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Όνομα μελισσιού').fill('007');
  await page.getByRole('button', { name: 'Προσθήκη μελισσιού' }).click();
  await expect(page.locator('[data-hive-row]')).toHaveText(['007']);
});

test('refuses a name of 41 characters, shows the field message and adds no row', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Όνομα μελισσιού').fill('α'.repeat(41));
  await page.getByRole('button', { name: 'Προσθήκη μελισσιού' }).click();
  await expect(page.locator('#hive-name-error')).toHaveText('Το όνομα πρέπει να έχει από 1 έως 40 χαρακτήρες.');
  await expect(page.locator('[data-hive-row]')).toHaveCount(0);
});
