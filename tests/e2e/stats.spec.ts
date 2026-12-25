import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { insertHarvest, insertHive, insertInspection } from '../helpers/db';
import { resetRecords, signInWithCookie } from '../helpers/e2e-owner';

let hiveId = '';

test.beforeEach(async ({ page, baseURL }) => {
  await resetRecords();
  hiveId = await insertHive({ name: '7' });
  await signInWithCookie(page, baseURL ?? 'http://localhost:3100');
});

test('the statistics tab draws one chart per inspection measure and one for harvests', async ({ page }) => {
  await insertInspection(hiveId, { inspectedOn: '2026-06-01', populationFrames: 4 });
  await insertInspection(hiveId, { inspectedOn: '2026-06-20', populationFrames: 9 });
  await insertInspection(hiveId, { inspectedOn: '2026-07-15', populationFrames: 14 });
  await insertHarvest(hiveId, { harvestedOn: '2026-07-20', kilograms: 12 });

  await page.goto(`/hives/${hiveId}?tab=stats`);
  await expect(page.getByRole('link', { name: 'Στατιστικά' })).toHaveAttribute('aria-current', 'page');

  for (const name of [
    'Πλαίσια πληθυσμού',
    'Πλαίσια γόνου',
    'Επάρκεια τροφών',
    'Άχτιστα τελάρα',
    'Ηλικία βασίλισσας',
    'Κιλά',
  ]) {
    await expect(page.getByRole('img', { name })).toBeVisible();
  }
  await expect(page.locator('figure')).toHaveCount(6);
});

test('the statistics tab lists the same values in a table, newest first', async ({
  page,
}) => {
  await insertInspection(hiveId, { inspectedOn: '2026-06-01', populationFrames: 4 });
  await insertInspection(hiveId, { inspectedOn: '2026-06-20', populationFrames: 9 });

  await page.goto(`/hives/${hiveId}?tab=stats`);
  const inspectionsTable = page.locator('table').first();
  await inspectionsTable.evaluate((table) => table.closest('details')?.setAttribute('open', ''));
  await expect(inspectionsTable.locator('tbody tr')).toHaveCount(2);
  // The table is newest first; the chart draws the oldest on the left.
  await expect(inspectionsTable.locator('tbody tr').first()).toContainText('20/6');
  await expect(inspectionsTable.locator('tbody tr').first().locator('td').first()).toHaveText('9');
});

test('the statistics tab of a hive with no records says so in both sections', async ({ page }) => {
  await page.goto(`/hives/${hiveId}?tab=stats`);
  await expect(page.getByText('Δεν υπάρχουν εγγραφές ακόμη.')).toHaveCount(2);
  await expect(page.locator('figure')).toHaveCount(0);
});

test('the statistics tab has no serious or critical accessibility problems', async ({ page }) => {
  await insertInspection(hiveId, { inspectedOn: '2026-06-01' });
  await insertHarvest(hiveId, { harvestedOn: '2026-06-02' });
  await page.goto(`/hives/${hiveId}?tab=stats`);
  await expect(page.getByRole('img', { name: 'Κιλά' })).toBeVisible();

  const results = await new AxeBuilder({ page }).analyze();
  const blocking = results.violations.filter(
    (violation) => violation.impact === 'serious' || violation.impact === 'critical',
  );
  expect(blocking.map((violation) => violation.id)).toEqual([]);
});
