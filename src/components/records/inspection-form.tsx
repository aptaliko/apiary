'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useRef, useState } from 'react';
import { createInspectionAction, updateInspectionAction } from '@/actions/inspections';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { NumberPicker } from '@/components/input/number-picker';
import { t } from '@/i18n';
import { INSPECTION_MAX, type InspectionInput } from '@/domain/schemas';
import { settle } from '@/lib/unexpected';
import { DictateButton } from '@/components/records/dictate-button';
import { appendDictation } from '@/lib/dictation';

const NUMBER_FIELDS = [
  { name: 'populationFrames', label: 'inspection.populationFrames' },
  { name: 'broodFrames', label: 'inspection.broodFrames' },
  { name: 'foodSupply', label: 'inspection.foodSupply' },
  { name: 'emptyFrames', label: 'inspection.emptyFrames' },
  { name: 'queenAge', label: 'inspection.queenAge' },
] as const;

const EMPTY: Omit<InspectionInput, 'inspectedOn'> = {
  populationFrames: 0,
  broodFrames: 0,
  foodSupply: 0,
  emptyFrames: 0,
  queenAge: 0,
  note: '',
};

// A new inspection starts with today's date and every number at 0. An edited one starts with its
// stored values. Save is blocked while a request is in flight, and a ref catches a double tap that
// arrives before the button re-renders, so one tap saves one record.
export function InspectionForm({
  hiveId,
  today,
  initial,
  inspectionId,
}: {
  hiveId: string;
  today: string;
  initial?: InspectionInput;
  inspectionId?: string;
}) {
  const router = useRouter();
  const [values, setValues] = useState<InspectionInput>(initial ?? { inspectedOn: today, ...EMPTY });
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const inFlight = useRef(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setMessage(null);
    const result = inspectionId
      ? await settle(updateInspectionAction(inspectionId, values))
      : await settle(createInspectionAction(hiveId, values));
    inFlight.current = false;
    setPending(false);
    if (result.ok) {
      router.replace(`/hives/${hiveId}?tab=inspections`);
      return;
    }
    setMessage(result.message);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6" noValidate>
      <Field id="inspected-on" label={t('records.date')} error={undefined}>
        <input
          id="inspected-on"
          name="inspectedOn"
          type="date"
          value={values.inspectedOn}
          onChange={(event) => setValues({ ...values, inspectedOn: event.target.value })}
          className="min-h-12 rounded-lg border border-line bg-surface px-4 text-lg"
        />
      </Field>
      {NUMBER_FIELDS.map((field) => (
        <NumberPicker
          key={field.name}
          label={t(field.label)}
          name={field.name}
          min={0}
          max={INSPECTION_MAX[field.name]}
          value={values[field.name]}
          onChange={(value) => setValues({ ...values, [field.name]: value })}
        />
      ))}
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
        <Button variant="secondary" type="button" onClick={() => router.push(`/hives/${hiveId}?tab=inspections`)}>
          {t('records.cancel')}
        </Button>
      </div>
    </form>
  );
}
