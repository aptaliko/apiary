import type { Page } from '@playwright/test';
import { auth } from '@/lib/auth';
import { OWNER_EMAIL } from '@/lib/owner';
import * as schema from '@/db/schema';
import { testDb } from './db';

// Signs the owner in without the sign-in form. The form is limited to five attempts a minute per
// address, and a suite would use them up, so the session is created here and its cookies are set
// in the browser. The form itself has one dedicated test (tests/e2e/sign-in.spec.ts).
export async function signInWithCookie(page: Page, baseURL: string): Promise<void> {
  const { headers } = await auth.api.signInEmail({
    body: { email: OWNER_EMAIL, password: process.env.OWNER_PASSWORD ?? '' },
    returnHeaders: true,
  });
  const cookies = headers.getSetCookie().map((line) => {
    const pair = line.split(';')[0];
    const at = pair.indexOf('=');
    return { name: pair.slice(0, at), value: pair.slice(at + 1), url: baseURL };
  });
  await page.context().addCookies(cookies);
}

// Empties the hives. Their inspections and harvests go with them (the database cascades).
export async function resetRecords(): Promise<void> {
  await testDb.delete(schema.hives);
}
