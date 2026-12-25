'use server';

import { run } from '@/actions/run';
import { ValidationError } from '@/domain/errors';
import { t } from '@/i18n';
import { type ActionResult, fail, succeed } from '@/lib/action-result';
import {
  changeOwnerPassword,
  createOwner,
  OwnerExistsError,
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

// Changes the owner's password, given the current one. Every session then ends.
export async function changePasswordAction(currentPassword: string, newPassword: string): Promise<ActionResult<null>> {
  return run('changePasswordAction', async () => {
    try {
      await changeOwnerPassword(currentPassword, newPassword);
    } catch (err) {
      if (err instanceof WrongPasswordError) throw new ValidationError('current', 'auth.wrongCurrent');
      if (err instanceof PasswordLengthError) throw new ValidationError('password', 'auth.passwordLength');
      throw err;
    }
    return null;
  });
}
