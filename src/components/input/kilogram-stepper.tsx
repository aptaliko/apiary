'use client';

import { t } from '@/i18n';
import { stepKilograms } from '@/lib/steps';

// Sets kilograms with four buttons, −5, −1, +1 and +5, and shows the value large in the middle
// (spec 7.3). The parent owns the value; the value stays within 0 to 200.
export function KilogramStepper({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  const down = [-5, -1] as const;
  const up = [1, 5] as const;
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-2">
      <span className="text-lg font-semibold">{label}</span>
      <div className="flex items-center justify-between gap-2">
        {down.map((delta) => (
          <button
            key={delta}
            type="button"
            onClick={() => onChange(stepKilograms(value, delta))}
            className="min-h-12 min-w-12 rounded-lg border border-stone-400 bg-white px-3 text-lg font-semibold text-stone-900"
          >
            {delta}
          </button>
        ))}
        <output aria-live="polite" className="text-4xl font-bold tabular-nums">
          {value} {t('records.kilogramsShort')}
        </output>
        {up.map((delta) => (
          <button
            key={delta}
            type="button"
            onClick={() => onChange(stepKilograms(value, delta))}
            className="min-h-12 min-w-12 rounded-lg border border-stone-400 bg-white px-3 text-lg font-semibold text-stone-900"
          >
            +{delta}
          </button>
        ))}
      </div>
    </div>
  );
}
