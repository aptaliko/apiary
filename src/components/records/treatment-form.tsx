'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useRef, useState } from 'react';
import { createTreatmentAction, updateTreatmentAction } from '@/actions/treatments';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { t } from '@/i18n';
import type { TreatmentInput } from '@/domain/schemas';
import { settle } from '@/lib/unexpected';
import { DictateButton } from '@/components/records/dictate-button';
import { appendDictation } from '@/lib/dictation';

// A varroa treatment is a date, the treatment used, and an optional note. Save is guarded against a
// double tap, as for the other records.
export function TreatmentForm({
  hiveId,
  today,
  initial,
  treatmentId,
}: {
  hiveId: string;
  today: string;
  initial?: TreatmentInput;
  treatmentId?: string;
}) {
  const router = useRouter();
  const [values, setValues] = useState<TreatmentInput>(initial ?? { treatedOn: today, treatmentType: '', note: '' });
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const inFlight = useRef(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setMessage(null);
    const result = treatmentId
      ? await settle(updateTreatmentAction(treatmentId, values))
      : await settle(createTreatmentAction(hiveId, values));
    inFlight.current = false;
    setPending(false);
    if (result.ok) {
      router.replace(`/hives/${hiveId}?tab=treatments`);
      return;
    }
    setMessage(result.message);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6" noValidate>
      <Field id="treated-on" label={t('records.date')}>
        <input
          id="treated-on"
          name="treatedOn"
          type="date"
          value={values.treatedOn}
          onChange={(event) => setValues({ ...values, treatedOn: event.target.value })}
          className="min-h-12 rounded-lg border border-line bg-surface px-4 text-lg"
        />
      </Field>
      <Field id="treatment-type" label={t('records.treatmentType')}>
        <input
          id="treatment-type"
          name="treatmentType"
          type="text"
          value={values.treatmentType}
          onChange={(event) => setValues({ ...values, treatmentType: event.target.value })}
          className="min-h-12 rounded-lg border border-line bg-surface px-4 text-lg"
        />
      </Field>
      <Field id="note" label={t('records.note')}>
        <textarea
          id="note"
          name="note"
          rows={3}
          value={values.note}
          onChange={(event) => setValues({ ...values, note: event.target.value })}
          className="rounded-lg border border-line bg-surface px-4 py-3 text-lg"
        />
        <DictateButton
          onSpoken={(text) => setValues((current) => ({ ...current, note: appendDictation(current.note, text) }))}
        />
      </Field>
      {message ? (
        <p role="alert" className="text-danger">
          {message}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {t('records.save')}
        </Button>
        <Button variant="secondary" type="button" onClick={() => router.push(`/hives/${hiveId}?tab=treatments`)}>
          {t('records.cancel')}
        </Button>
      </div>
    </form>
  );
}
