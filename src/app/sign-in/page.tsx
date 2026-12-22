import { redirect } from 'next/navigation';
import { SignInForm } from '@/app/sign-in/sign-in-form';
import { t } from '@/i18n';
import { getOwnerSession } from '@/lib/session';

// Reads the session at request time, so the route blocks on it.
export const instant = false;

export default async function SignInPage() {
  if (await getOwnerSession()) redirect('/');
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-6 p-6">
      <h1 className="text-3xl font-bold">{t('app.name')}</h1>
      <SignInForm />
    </main>
  );
}
