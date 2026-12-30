'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useRef, useState } from 'react';
import { createHarvestAction, updateHarvestAction } from '@/actions/harvests';
import { KilogramStepper } from '@/components/input/kilogram-stepper';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { t } from '@/i18n';
import type { HarvestInput } from '@/domain/schemas';
import { settle } from '@/lib/unexpected';
import { DictateButton } from '@/components/records/dictate-button';
import { appendDictation } from '@/lib/dictation';

// A harvest is a date and whole kilograms. Save is guarded against a double tap, as for inspections.
export function HarvestForm({
  hiveId,
  today,
  initial,
  harvestId,
}: {
  hiveId: string;
  today: string;
  initial?: HarvestInput;
  harvestId?: string;
}) {
  const router = useRouter();
  const [values, setValues] = useState<HarvestInput>(initial ?? { harvestedOn: today, kilograms: 0, note: '' });
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const inFlight = useRef(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setMessage(null);
    const result = harvestId
      ? await settle(updateHarvestAction(harvestId, values))
      : await settle(createHarvestAction(hiveId, values));
    inFlight.current = false;
    setPending(false);
    if (result.ok) {
      router.replace(`/hives/${hiveId}?tab=harvests`);
      return;
    }
    setMessage(result.message);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6" noValidate>
      <Field id="harvested-on" label={t('records.date')}>
        <input
          id="harvested-on"
          name="harvestedOn"
          type="date"
          value={values.harvestedOn}
          onChange={(event) => setValues({ ...values, harvestedOn: event.target.value })}
          className="min-h-12 rounded-lg border border-line bg-surface px-4 text-lg"
        />
      </Field>
      <KilogramStepper
        label={t('records.kilograms')}
        value={values.kilograms}
        onChange={(kilograms) => setValues({ ...values, kilograms })}
      />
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
        <Button variant="secondary" type="button" onClick={() => router.push(`/hives/${hiveId}?tab=harvests`)}>
          {t('records.cancel')}
        </Button>
      </div>
    </form>
  );
}
