import { type ActionResult, fail, succeed } from '@/lib/action-result';
import { t } from '@/i18n';
import { NotFoundError, ValidationError } from '@/domain/errors';
import { AuthorizationError, requireOwner } from '@/lib/guards';
import { logUnexpected } from '@/lib/unexpected';

// The one path every record action takes: the owner session is checked first, then the work runs,
// and each kind of failure becomes its Greek message. A server action never throws to the page.
export async function run<T>(where: string, work: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    await requireOwner();
    return succeed(await work());
  } catch (err) {
    if (err instanceof AuthorizationError) return fail(t('errors.UNAUTHENTICATED'));
    if (err instanceof ValidationError) return fail(t(err.messageKey, err.vars), err.field);
    if (err instanceof NotFoundError) return fail(t('errors.NOT_FOUND'));
    logUnexpected(where, err);
    return fail(t('errors.UNEXPECTED'));
  }
}
