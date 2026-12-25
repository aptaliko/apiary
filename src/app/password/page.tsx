import Link from 'next/link';
import { ChangePasswordForm } from '@/components/auth/change-password-form';
import { Bees } from '@/components/ui/bees';
import { Icon } from '@/components/ui/icon';
import { t } from '@/i18n';

// Changes the owner's password. It asks for the current password, so it needs no session and no mail.
// It does not recover a forgotten password: that still needs `pnpm owner:set-password` run against the
// database, because without the current password nothing here can prove who is asking.
export default function PasswordPage() {
  return (
    <div className="relative min-h-dvh overflow-hidden">
      <Bees />
      <main className="relative mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-6 p-6">
        <Link
          href="/"
          title={t('app.backHome')}
          className="inline-flex min-h-12 min-w-12 items-center self-start rounded-lg text-muted hover:text-ink"
        >
          <Icon name="arrowLeft" />
          <span className="sr-only">{t('app.backHome')}</span>
        </Link>
        <h1 className="text-center text-3xl font-bold">{t('auth.changeTitle')}</h1>
        <ChangePasswordForm />
      </main>
    </div>
  );
}
