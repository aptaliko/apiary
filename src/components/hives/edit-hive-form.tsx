'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useRef, useState } from 'react';
import { renameHiveAction } from '@/actions/hives';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { t } from '@/i18n';
import { settle } from '@/lib/unexpected';

// Renames a hive. The name field shows its own problem; a double tap on Save renames once.
export function EditHiveForm({ hiveId, initialName }: { hiveId: string; initialName: string }) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<{ message: string; field?: string } | null>(null);
  const [pending, setPending] = useState(false);
  const inFlight = useRef(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setError(null);
    const result = await settle(renameHiveAction(hiveId, name));
    inFlight.current = false;
    setPending(false);
    if (result.ok) {
      router.replace(`/hives/${hiveId}`);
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
      <div>
        <Button type="submit" disabled={pending}>
          {t('hive.save')}
        </Button>
      </div>
    </form>
  );
}
