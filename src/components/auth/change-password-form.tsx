'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { changePasswordAction } from '@/actions/owner';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { t } from '@/i18n';
import { settle } from '@/lib/unexpected';

const MIN_LENGTH = 12;
const MAX_LENGTH = 128;

// The owner changes the password by giving the current one. Nothing is sent by mail. When it
// succeeds every session has ended, so the browser goes to the sign-in page.
export function ChangePasswordForm() {
  const router = useRouter();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [currentError, setCurrentError] = useState<string | undefined>();
  const [nextError, setNextError] = useState<string | undefined>();
  const [confirmError, setConfirmError] = useState<string | undefined>();
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setCurrentError(undefined);
    setNextError(undefined);
    setConfirmError(undefined);
    if (next.length < MIN_LENGTH || next.length > MAX_LENGTH) {
      setNextError(t('auth.passwordLength'));
      return;
    }
    if (next !== confirm) {
      setConfirmError(t('auth.mismatch'));
      return;
    }
    setPending(true);
    const result = await settle(changePasswordAction(current, next));
    setPending(false);
    if (result.ok) {
      router.replace('/sign-in');
      router.refresh();
      return;
    }
    if ('field' in result && result.field === 'current') setCurrentError(result.message);
    else if ('field' in result && result.field === 'password') setNextError(result.message);
    else setMessage(result.message);
  }

  return (
    <form onSubmit={onSubmit} className="flex max-w-sm flex-col gap-4" noValidate>
      <Field id="current" label={t('auth.currentLabel')} error={currentError}>
        <input
          id="current"
          name="current"
          type="password"
          autoComplete="current-password"
          value={current}
          onChange={(event) => setCurrent(event.target.value)}
          aria-invalid={currentError ? true : undefined}
          className="min-h-12 rounded-lg border border-stone-400 bg-white px-4 text-lg"
        />
      </Field>
      <Field id="next" label={t('auth.newLabel')} error={nextError}>
        <input
          id="next"
          name="next"
          type="password"
          autoComplete="new-password"
          value={next}
          onChange={(event) => setNext(event.target.value)}
          aria-invalid={nextError ? true : undefined}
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
      <Button type="submit" disabled={pending || current.length === 0 || next.length === 0}>
        {t('auth.changeSubmit')}
      </Button>
    </form>
  );
}
