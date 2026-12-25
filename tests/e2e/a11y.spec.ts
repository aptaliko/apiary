import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { insertHarvest, insertHive, insertInspection } from '../helpers/db';
import { resetRecords, signInWithCookie } from '../helpers/e2e-owner';

// Only the impacts that block use are failures; minor and moderate findings are reported by axe but
// do not fail the run.
const BLOCKING = ['serious', 'critical'];

async function expectNoBlockingViolations(page: Page, pageName: string): Promise<void> {
  const results = await new AxeBuilder({ page }).analyze();
  const blocking = results.violations
    .filter((violation) => violation.impact && BLOCKING.includes(violation.impact))
    .map(
      (violation) =>
        `${violation.id} (${violation.impact}): ${violation.help} -> ${violation.nodes.map((node) => node.target.join(' ')).join(' | ')}`,
    );
  expect(blocking, pageName).toEqual([]);
}

test.beforeEach(async () => {
  await resetRecords();
});

test('the sign-in page has no serious or critical accessibility problems', async ({ page }) => {
  await page.goto('/sign-in');
  await expect(page.getByRole('button', { name: 'Είσοδος' })).toBeVisible();
  await expectNoBlockingViolations(page, 'sign-in');
});

test('the home page has no serious or critical accessibility problems', async ({ page, baseURL }) => {
  await insertHive({ name: '2' });
  await signInWithCookie(page, baseURL ?? 'http://localhost:3100');
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Τα μελίσσια μου' })).toBeVisible();
  await expectNoBlockingViolations(page, 'home');
});

test('the hive page has no serious or critical accessibility problems', async ({ page, baseURL }) => {
  const hiveId = await insertHive({ name: '2' });
  await signInWithCookie(page, baseURL ?? 'http://localhost:3100');
  await page.goto(`/hives/${hiveId}`);
  await expect(page.getByRole('navigation', { name: 'Ενότητες μελισσιού' })).toBeVisible();
  await expectNoBlockingViolations(page, 'hive');
});

test('the inspection form has no serious or critical accessibility problems', async ({ page, baseURL }) => {
  const hiveId = await insertHive({ name: '2' });
  await signInWithCookie(page, baseURL ?? 'http://localhost:3100');
  await page.goto(`/hives/${hiveId}/inspections/new`);
  await expect(page.getByRole('group', { name: 'Πλαίσια πληθυσμού' })).toBeVisible();
  await expectNoBlockingViolations(page, 'inspection form');
});

test('the inspection and harvest lists have no serious or critical accessibility problems', async ({
  page,
  baseURL,
}) => {
  const hiveId = await insertHive({ name: '2' });
  await insertInspection(hiveId);
  await insertHarvest(hiveId);
  await signInWithCookie(page, baseURL ?? 'http://localhost:3100');

  await page.goto(`/hives/${hiveId}?tab=inspections`);
  await expect(page.locator('[data-inspection-row]')).toHaveCount(1);
  await expectNoBlockingViolations(page, 'inspections list');

  await page.goto(`/hives/${hiveId}?tab=harvests`);
  await expect(page.locator('[data-harvest-row]')).toHaveCount(1);
  await expectNoBlockingViolations(page, 'harvests list');
});

test('the change-password page has no serious or critical accessibility problems', async ({ page, baseURL }) => {
  await signInWithCookie(page, baseURL ?? 'http://localhost:3100');
  await page.goto('/password');
  await expect(page.getByRole('heading', { name: 'Αλλαγή κωδικού' })).toBeVisible();
  await expectNoBlockingViolations(page, 'password');
});
