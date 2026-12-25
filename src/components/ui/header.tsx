import Link from 'next/link';
import { signOutAction } from '@/actions/auth';
import { t } from '@/i18n';

// The top bar of every signed-in page: the app name, the password page and sign-out.
export function Header() {
  return (
    <header className="border-b border-stone-300 bg-white">
      <nav className="mx-auto flex max-w-2xl items-center justify-between gap-4 p-4">
        <span className="text-2xl font-bold">{t('app.name')}</span>
        <div className="flex items-center gap-2">
          <Link
            href="/password"
            className="inline-flex min-h-12 min-w-12 items-center rounded-lg px-4 text-lg font-semibold text-stone-900 hover:bg-stone-100"
          >
            {t('auth.changeLink')}
          </Link>
          <form action={signOutAction}>
            <button type="submit" className="min-h-12 min-w-12 rounded-lg px-4 text-lg font-semibold text-stone-900">
              {t('auth.signOut')}
            </button>
          </form>
        </div>
      </nav>
    </header>
  );
}
