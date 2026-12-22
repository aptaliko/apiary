'use client';

// Chooses a whole number from on-screen buttons: the owner never types a number (spec 7.3).
// The selected value is marked with aria-pressed and a filled background. The parent owns the value.
export function NumberPicker({
  label,
  name,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  name: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const numbers = Array.from({ length: max - min + 1 }, (_, index) => min + index);
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-2">
      <span className="text-lg font-semibold">{label}</span>
      <div className="grid grid-cols-6 gap-2">
        {numbers.map((n) => (
          <button
            key={n}
            type="button"
            data-name={name}
            aria-pressed={n === value}
            onClick={() => onChange(n)}
            className={`min-h-12 min-w-12 rounded-lg text-lg font-semibold tabular-nums ${
              n === value ? 'bg-amber-700 text-white' : 'border border-stone-400 bg-white text-stone-900'
            }`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
