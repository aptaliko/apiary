'use server';

import { headers } from 'next/headers';
import { type ActionResult, fail, succeed } from '@/lib/action-result';
import { takeAttempt } from '@/lib/attempt-limit';
import { clientIp, trustedProxies } from '@/lib/client-ip';
import { t } from '@/i18n';
import {
  changeOwnerPassword,
  createOwner,
  OwnerExistsError,
  OwnerMissingError,
  PasswordLengthError,
  WrongPasswordError,
} from '@/lib/owner-account';
import { logUnexpected } from '@/lib/unexpected';

// Sets the owner's password on a fresh install. It works only while no owner exists: once the
// owner is created, this refuses, and the sign-in page no longer offers it.
export async function setupOwnerAction(password: string): Promise<ActionResult<null>> {
  try {
    await createOwner(password);
    return succeed(null);
  } catch (err) {
    if (err instanceof OwnerExistsError) return fail(t('auth.alreadySet'));
    if (err instanceof PasswordLengthError) return fail(t('auth.passwordLength'), 'password');
    logUnexpected('setupOwnerAction', err);
    return fail(t('errors.UNEXPECTED'));
  }
}

// Changes the owner's password, given the current one. No session is needed: the current password
// is the proof. Attempts are limited per client address, because this page checks a password
// without a session. Every session ends when the change succeeds, so the owner signs in again.
export async function changePasswordAction(currentPassword: string, newPassword: string): Promise<ActionResult<null>> {
  const address = clientIp((await headers()).get('x-forwarded-for'), trustedProxies()) ?? 'unknown';
  if (!takeAttempt(address)) return fail(t('auth.rateLimited'));
  try {
    await changeOwnerPassword(currentPassword, newPassword);
    return succeed(null);
  } catch (err) {
    if (err instanceof WrongPasswordError) return fail(t('auth.wrongCurrent'), 'current');
    if (err instanceof PasswordLengthError) return fail(t('auth.passwordLength'), 'password');
    if (err instanceof OwnerMissingError) return fail(t('auth.noPassword'));
    logUnexpected('changePasswordAction', err);
    return fail(t('errors.UNEXPECTED'));
  }
}
