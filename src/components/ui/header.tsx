import { signOutAction } from '@/actions/auth';
import { t } from '@/i18n';

// The top bar of every signed-in page: the app name and sign-out.
export function Header() {
  return (
    <header className="border-b border-stone-300 bg-white">
      <nav className="mx-auto flex max-w-2xl items-center justify-between gap-4 p-4">
        <span className="text-2xl font-bold">{t('app.name')}</span>
        <form action={signOutAction}>
          <button type="submit" className="min-h-12 min-w-12 rounded-lg px-4 text-lg font-semibold text-stone-900">
            {t('auth.signOut')}
          </button>
        </form>
      </nav>
    </header>
  );
}
