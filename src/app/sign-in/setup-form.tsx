'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { setupOwnerAction } from '@/actions/owner';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { t } from '@/i18n';
import { settle } from '@/lib/unexpected';

const MIN_LENGTH = 12;
const MAX_LENGTH = 128;

// Shown on a fresh install, while no owner exists: the owner sets the password here, once.
export function SetupForm() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [confirmError, setConfirmError] = useState<string | undefined>();
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setPasswordError(undefined);
    setConfirmError(undefined);
    if (password.length < MIN_LENGTH || password.length > MAX_LENGTH) {
      setPasswordError(t('auth.passwordLength'));
      return;
    }
    if (password !== confirm) {
      setConfirmError(t('auth.mismatch'));
      return;
    }
    setPending(true);
    const result = await settle(setupOwnerAction(password));
    setPending(false);
    if (result.ok) {
      // The owner now exists, so the page renders the sign-in form.
      router.refresh();
      return;
    }
    if ('field' in result && result.field === 'password') setPasswordError(result.message);
    else setMessage(result.message);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <Field id="password" label={t('auth.passwordLabel')} error={passwordError}>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-invalid={passwordError ? true : undefined}
          className="min-h-12 rounded-lg border border-stone-400 bg-white px-4 text-lg"
        />
      </Field>
      <Field id="confirm" label={t('auth.confirmLabel')} error={confirmError}>
        <input
          id="confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          aria-invalid={confirmError ? true : undefined}
          className="min-h-12 rounded-lg border border-stone-400 bg-white px-4 text-lg"
        />
      </Field>
      {message ? (
        <p role="alert" className="text-red-700">
          {message}
        </p>
      ) : null}
      <Button type="submit" disabled={pending || password.length === 0}>
        {t('auth.setupSubmit')}
      </Button>
    </form>
  );
}
