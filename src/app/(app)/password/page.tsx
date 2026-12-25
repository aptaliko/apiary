import Link from 'next/link';
import { ChangePasswordForm } from '@/components/auth/change-password-form';
import { t } from '@/i18n';
import { requireOwnerPage } from '@/lib/session';

// Reads the session at request time, so the route blocks on it (instant = false) as the other dynamic pages do.
export const instant = false;

// The owner's password page: change it with the current one. Nothing is sent by mail.
export default async function PasswordPage() {
  await requireOwnerPage();
  return (
    <>
      <Link
        href="/"
        className="mb-3 inline-flex min-h-12 items-center gap-2 text-lg font-semibold text-stone-700 hover:text-stone-900 hover:underline"
      >
        <span aria-hidden="true">←</span>
        {t('app.backHome')}
      </Link>
      <h1 className="mb-6 text-3xl font-bold">{t('auth.changeTitle')}</h1>
      <ChangePasswordForm />
    </>
  );
}
