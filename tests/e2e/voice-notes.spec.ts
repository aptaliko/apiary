import { expect, test } from '@playwright/test';
import { insertHive } from '../helpers/db';
import { resetRecords, signInWithCookie } from '../helpers/e2e-owner';

let hiveId = '';

// Headless Chromium has no microphone, so the page gets a stand-in recognizer. It records how it was
// configured and lets the test deliver a spoken result.
const fakeRecognizer = () => {
  class FakeRecognition {
    lang = '';
    continuous = false;
    interimResults = false;
    onresult: ((event: unknown) => void) | null = null;
    onstart: (() => void) | null = null;
    onend: (() => void) | null = null;
    onerror: ((event: unknown) => void) | null = null;
    start() {
      (window as unknown as { __fake: FakeRecognition }).__fake = this;
    }
    stop() {
      this.onend?.();
    }
    abort() {
      this.onend?.();
    }
  }
  Object.defineProperty(window, 'SpeechRecognition', { value: FakeRecognition, configurable: true });
  Object.defineProperty(window, 'webkitSpeechRecognition', { value: FakeRecognition, configurable: true });
};

test.beforeEach(async ({ page, baseURL }) => {
  await resetRecords();
  hiveId = await insertHive({ name: '5' });
  await signInWithCookie(page, baseURL ?? 'http://localhost:3100');
});

test('dictating into the note adds the spoken Greek words to the note field', async ({ page }) => {
  await page.addInitScript(fakeRecognizer);
  await page.goto(`/hives/${hiveId}/inspections/new`);
  await page.getByLabel('Σημείωση').fill('Πρώτο μέλι');

  await page.getByRole('button', { name: 'Υπαγόρευση' }).click();
  await expect(page.getByText('Ακούω…')).toHaveCount(0);
  await page.evaluate(() => (window as unknown as { __fake: { onstart: () => void } }).__fake.onstart());
  await expect(page.getByText('Ακούω…')).toBeVisible();
  const language = await page.evaluate(() => (window as unknown as { __fake: { lang: string } }).__fake.lang);
  expect(language).toBe('el-GR');

  await page.evaluate(() => {
    const fake = (window as unknown as { __fake: { onresult: (event: unknown) => void } }).__fake;
    fake.onresult({
      resultIndex: 0,
      results: [Object.assign([{ transcript: ' πολλά αυγά ', confidence: 0.9 }], { isFinal: true })],
    });
  });
  await expect(page.getByLabel('Σημείωση')).toHaveValue('Πρώτο μέλι πολλά αυγά');
});

test('a microphone error ends listening even when the browser sends no end event', async ({ page }) => {
  await page.addInitScript(fakeRecognizer);
  await page.goto(`/hives/${hiveId}/treatments/new`);

  await page.getByRole('button', { name: 'Υπαγόρευση' }).click();
  await page.evaluate(() => {
    const fake = (window as unknown as { __fake: { onstart: () => void; onerror: (e: unknown) => void } }).__fake;
    fake.onstart();
    fake.onerror({ error: 'not-allowed' });
  });

  await expect(page.getByRole('alert').filter({ hasText: 'Η υπαγόρευση δεν λειτούργησε' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Υπαγόρευση' })).toBeVisible();
  await expect(page.getByText('Ακούω…')).toHaveCount(0);
});

test('a request that is refused before listening starts does not show listening', async ({ page }) => {
  await page.addInitScript(fakeRecognizer);
  await page.goto(`/hives/${hiveId}/treatments/new`);

  await page.getByRole('button', { name: 'Υπαγόρευση' }).click();
  await page.evaluate(() => {
    (window as unknown as { __fake: { onerror: (e: unknown) => void } }).__fake.onerror({ error: 'not-allowed' });
  });

  await expect(page.getByRole('alert').filter({ hasText: 'Η υπαγόρευση δεν λειτούργησε' })).toBeVisible();
  await expect(page.getByText('Ακούω…')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Υπαγόρευση' })).toBeVisible();
});

test('the dictation button is not shown when the browser cannot recognize speech', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'SpeechRecognition', { value: undefined, configurable: true });
    Object.defineProperty(window, 'webkitSpeechRecognition', { value: undefined, configurable: true });
  });
  await page.goto(`/hives/${hiveId}/harvests/new`);
  await expect(page.getByLabel('Σημείωση')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Υπαγόρευση' })).toHaveCount(0);
});
