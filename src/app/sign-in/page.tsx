import { redirect } from 'next/navigation';
import { SetupForm } from '@/app/sign-in/setup-form';
import { SignInForm } from '@/app/sign-in/sign-in-form';
import { Bees } from '@/components/ui/bees';
import { t } from '@/i18n';
import { ownerExists } from '@/lib/owner-account';
import { getOwnerSession } from '@/lib/session';

// Reads the session and the database at request time, so the route blocks on them.
export const instant = false;

// On a fresh install no owner exists yet, so the page offers to set the password. Once the owner
// exists, it is the sign-in form.
export default async function SignInPage() {
  if (await getOwnerSession()) redirect('/');
  const hasOwner = await ownerExists();
  return (
    <div className="relative min-h-dvh overflow-hidden">
      <Bees />
      <main className="relative mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-6 p-6">
        <h1 className="text-center text-3xl font-bold">{t('app.name')}</h1>
        {hasOwner ? (
          <SignInForm />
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
