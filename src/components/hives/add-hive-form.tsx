'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { createHiveAction } from '@/actions/hives';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { t } from '@/i18n';
import { settle } from '@/lib/unexpected';

// Adds a hive. The name is text, so it can be a number. The name field shows its own problem.
export function AddHiveForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [error, setError] = useState<{ message: string; field?: string } | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const result = await settle(createHiveAction(name));
    setPending(false);
    if (result.ok) {
      setName('');
      router.refresh();
      return;
    }
    setError({ message: result.message, field: 'field' in result ? result.field : undefined });
  }

  const nameError = error?.field === 'name' ? error.message : undefined;
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <Field id="hive-name" label={t('hives.nameLabel')} error={nameError}>
        <input
          id="hive-name"
          name="name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-describedby={nameError ? 'hive-name-error' : undefined}
          aria-invalid={nameError ? true : undefined}
          className="min-h-12 rounded-lg border border-stone-400 bg-white px-4 text-lg"
        />
      </Field>
      {error && !nameError ? (
        <p role="alert" className="text-red-700">
          {error.message}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {t('hives.add')}
      </Button>
    </form>
  );
}
