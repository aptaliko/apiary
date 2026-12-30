import { expect, test, type Page } from '@playwright/test';
import { insertHive } from '../helpers/db';
import { resetRecords, signInWithCookie } from '../helpers/e2e-owner';

// Each number's buttons run from 0 to its own largest value.
const INSPECTION_GROUPS = [
  { label: 'Πλαίσια πληθυσμού', buttons: 21 },
  { label: 'Πλαίσια γόνου', buttons: 21 },
  { label: 'Επάρκεια τροφών', buttons: 11 },
  { label: 'Άχτιστα τελάρα', buttons: 6 },
  { label: 'Ηλικία βασίλισσας', buttons: 6 },
];
const MIN_TARGET = 48;

let hiveId = '';

test.beforeEach(async ({ page, baseURL }) => {
  await resetRecords();
  hiveId = await insertHive({ name: '9' });
  await signInWithCookie(page, baseURL ?? 'http://localhost:3100');
});

// Two clicks in the same tick: the second arrives before React re-renders the disabled button.
async function clickSaveTwice(page: Page): Promise<void> {
  await page.evaluate(() => {
    const save = [...document.querySelectorAll('button')].find((b) => b.textContent === 'Αποθήκευση');
    save?.click();
    save?.click();
  });
}

test('a double tap on Save adds one harvest', async ({ page }) => {
  await page.goto(`/hives/${hiveId}/harvests/new`);
  await page.getByRole('group', { name: 'Κιλά' }).getByRole('button', { name: '+5' }).click();
  await clickSaveTwice(page);

  await expect(page).toHaveURL(new RegExp(`/hives/${hiveId}\\?tab=harvests$`));
  await page.waitForLoadState('networkidle');
  await expect(page.locator('[data-harvest-row]')).toHaveCount(1);
});

test('every number button on the inspection form is at least 48 by 48 pixels', async ({ page }) => {
  await page.goto(`/hives/${hiveId}/inspections/new`);
  for (const { label, buttons: count } of INSPECTION_GROUPS) {
    const buttons = page.getByRole('group', { name: label }).getByRole('button');
    await expect(buttons).toHaveCount(count);
    for (const button of await buttons.all()) {
      const box = await button.boundingBox();
      expect(box, label).not.toBeNull();
      expect(box!.width, label).toBeGreaterThanOrEqual(MIN_TARGET);
      expect(box!.height, label).toBeGreaterThanOrEqual(MIN_TARGET);
    }
  }
});

test('every kilogram button on the harvest form is at least 48 by 48 pixels', async ({ page }) => {
  await page.goto(`/hives/${hiveId}/harvests/new`);
  const buttons = page.getByRole('group', { name: 'Κιλά' }).getByRole('button');
  await expect(buttons).toHaveCount(4);
  for (const button of await buttons.all()) {
    const box = await button.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width).toBeGreaterThanOrEqual(MIN_TARGET);
    expect(box!.height).toBeGreaterThanOrEqual(MIN_TARGET);
  }
});
