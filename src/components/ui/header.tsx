import Link from 'next/link';
import { signOutAction } from '@/actions/auth';
import { Icon } from '@/components/ui/icon';
import { t } from '@/i18n';

// The top bar of every signed-in page: the app name, the password page and sign-out. The two actions
// are icons; their Greek names are screen-reader text and tooltips.
export function Header() {
  return (
    <header className="border-b border-line bg-surface">
      <nav className="mx-auto flex max-w-2xl items-center justify-between gap-4 p-4">
        <span className="text-2xl font-bold">{t('app.name')}</span>
        <div className="flex items-center gap-2">
          <Link
            href="/password"
            title={t('auth.changeLink')}
            className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-lg text-ink hover:bg-raised"
          >
            <Icon name="keyRound" />
            <span className="sr-only">{t('auth.changeLink')}</span>
          </Link>
          <form action={signOutAction}>
            <button
              type="submit"
              title={t('auth.signOut')}
              className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-lg text-ink hover:bg-raised"
            >
              <Icon name="logOut" />
              <span className="sr-only">{t('auth.signOut')}</span>
            </button>
          </form>
        </div>
      </nav>
    </header>
  );
}
