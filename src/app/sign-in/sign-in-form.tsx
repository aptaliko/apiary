'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { t } from '@/i18n';
import { authClient } from '@/lib/auth-client';
import { OWNER_EMAIL } from '@/lib/owner';

// The only field is the password: the account email is internal to the app.
export function SignInForm() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage(null);
    try {
      const { error } = await authClient.signIn.email({ email: OWNER_EMAIL, password });
      if (error) {
        setMessage(error.status === 429 ? t('auth.rateLimited') : t('auth.wrongPassword'));
      } else {
        router.replace('/');
        router.refresh();
      }
    } catch {
      setMessage(t('errors.NETWORK'));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <Field id="password" label={t('auth.passwordLabel')} error={message ?? undefined}>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-describedby={message ? 'password-error' : undefined}
          aria-invalid={message ? true : undefined}
          className="min-h-12 rounded-lg border border-stone-400 bg-white px-4 text-lg"
        />
      </Field>
      <Button type="submit" disabled={pending || password.length === 0}>
        {t('auth.signIn')}
      </Button>
    </form>
  );
}
