import Link from 'next/link';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { SetupForm } from '@/app/sign-in/setup-form';
import { SignInForm } from '@/app/sign-in/sign-in-form';
import { Bees } from '@/components/ui/bees';
import { t } from '@/i18n';
import { ownerExists } from '@/lib/owner-account';
import { getOwnerSession } from '@/lib/session';

// Reads the session and the database at request time, so the route blocks on them.
export const instant = false;

// Without a password yet, the page sets one. Once the owner exists, the page offers the two
// choices: sign in, or change the password with the current one.
export default async function SignInPage() {
  // Per request, not prerendered: see the password page. The scripts need the request's CSP nonce.
  await headers();
  if (await getOwnerSession()) redirect('/');
  const hasOwner = await ownerExists();
  return (
    <div className="relative min-h-dvh overflow-hidden">
      <Bees />
      <main className="relative mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-6 p-6">
        <h1 className="text-center text-3xl font-bold">{t('app.name')}</h1>
        {hasOwner ? (
          <>
            <SignInForm />
            <Link
              href="/password"
              className="inline-flex min-h-12 items-center justify-center text-lg font-semibold text-muted underline hover:text-ink"
            >
              {t('auth.changeTitle')}
            </Link>
          </>
        ) : (
          <>
            <h2 className="text-xl font-semibold">{t('auth.setupTitle')}</h2>
            <p className="text-lg">{t('auth.setupHint')}</p>
            <SetupForm />
          </>
        )}
      </main>
    </div>
  );
}
