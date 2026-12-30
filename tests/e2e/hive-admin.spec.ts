import { expect, test } from '@playwright/test';
import { insertHive } from '../helpers/db';
import { resetRecords, signInWithCookie } from '../helpers/e2e-owner';

const MISSING_ID = '00000000-0000-0000-0000-000000000000';
const NOT_FOUND_HEADING = 'Η σελίδα δεν βρέθηκε.';

test.beforeEach(async ({ page, baseURL }) => {
  await resetRecords();
  await signInWithCookie(page, baseURL ?? 'http://localhost:3100');
});

test('renames a hive and shows the new name on its page', async ({ page }) => {
  const hiveId = await insertHive({ name: '4' });
  await page.goto(`/hives/${hiveId}/edit`);
  await page.getByLabel('Όνομα μελισσιού').fill('12');
  await page.getByRole('button', { name: 'Αποθήκευση', exact: true }).click();

  await expect(page).toHaveURL(new RegExp(`/hives/${hiveId}$`));
  await expect(page.getByRole('heading', { level: 1, name: '12', exact: true })).toBeVisible();
});

test('warns that the records go too, then deletes the hive on the second tap', async ({ page }) => {
  const hiveId = await insertHive({ name: 'Για διαγραφή' });
  await page.goto(`/hives/${hiveId}/edit`);
  await page.getByRole('button', { name: 'Διαγραφή μελισσιού' }).click();

  await expect(
    page.getByText('Θα διαγραφούν και όλοι οι έλεγχοι, οι τρύγοι και οι θεραπείες αυτού του μελισσιού.'),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Επιβεβαίωση διαγραφής' }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText('Δεν υπάρχουν μελίσσια ακόμη.')).toBeVisible();
});

// The HTTP status is not asserted: the signed-in hive routes answer 200 with the not-found page,
// because the page streams before notFound() runs. Unknown routes still answer 404.
test('shows the not-found page for an unknown hive id', async ({ page }) => {
  for (const path of [`/hives/${MISSING_ID}`, `/hives/${MISSING_ID}/edit`]) {
    const response = await page.goto(path);
    expect(response?.status()).not.toBe(500);
    await expect(page.getByRole('heading', { name: NOT_FOUND_HEADING })).toBeVisible();
  }
});

test('shows the not-found page, not an error, for a malformed hive id', async ({ page }) => {
  for (const path of ['/hives/not-a-uuid', '/hives/not-a-uuid/edit']) {
    const response = await page.goto(path);
    expect(response?.status()).not.toBe(500);
    await expect(page.getByRole('heading', { name: NOT_FOUND_HEADING })).toBeVisible();
  }
});
