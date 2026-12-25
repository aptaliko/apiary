import Link from 'next/link';
import { ChangePasswordForm } from '@/components/auth/change-password-form';
import { t } from '@/i18n';

// Changes the owner's password with the current one. No session is needed, so it is reachable from
// the sign-in page when the password is forgotten and the owner cannot sign in. Nothing is sent by mail.
export default function PasswordPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-6 p-6">
      <Link
        href="/"
        className="inline-flex min-h-12 items-center gap-2 text-lg font-semibold text-stone-700 hover:text-stone-900 hover:underline"
      >
        <span aria-hidden="true">←</span>
        {t('app.backHome')}
      </Link>
      <h1 className="text-center text-3xl font-bold">{t('auth.changeTitle')}</h1>
      <ChangePasswordForm />
    </main>
  );
}
