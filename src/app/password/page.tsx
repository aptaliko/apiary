import Link from 'next/link';
import { headers } from 'next/headers';
import { ChangePasswordForm } from '@/components/auth/change-password-form';
import { Bees } from '@/components/ui/bees';
import { Icon } from '@/components/ui/icon';
import { t } from '@/i18n';

// Changes the owner's password. It asks for the current password, so it needs no session and no mail.
// It does not recover a forgotten password: that still needs `pnpm owner:set-password` run against the
// database, because without the current password nothing here can prove who is asking.
// Reads the request headers, so it is rendered per request: the Content Security Policy nonce is set per
// request, and a prerendered page's scripts would not carry it, so the browser would refuse to run them.
// Reads the request headers at request time, so the route blocks on them as the other dynamic pages do.
export const instant = false;

export default async function PasswordPage() {
  await headers();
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
