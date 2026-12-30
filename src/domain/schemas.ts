import { z } from 'zod';
import type { MessageKey } from '@/i18n';
import { ValidationError } from '@/domain/errors';

// Each rule names the Greek message key it fails with (zod's `error` option), so the first
// failing field can be reported with the right text.

export const hiveNameSchema = z
  .string({ error: 'validation.required' })
  .trim()
  .min(1, { error: 'validation.hiveNameLength' })
  .max(40, { error: 'validation.hiveNameLength' });

// An optional note. Surrounding spaces are removed; an empty note is stored as the empty string.
// The longest note a record may carry, in characters.
export const NOTE_MAX = 500;

export const noteSchema = z
  .string({ error: 'validation.required' })
  .trim()
  .max(NOTE_MAX, { error: 'validation.noteLength' })
  .default('');

const isoDate = z
  .string({ error: 'validation.dateInvalid' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, { error: 'validation.dateInvalid' })
  .refine(isRealDate, { error: 'validation.dateInvalid' });

// The largest value of each inspection count: frames 0 to 20, food supply 0 to 10, empty frames and the
// queen's age (in years) 0 to 5.
export const INSPECTION_MAX = {
  populationFrames: 20,
  broodFrames: 20,
  foodSupply: 10,
  emptyFrames: 5,
  queenAge: 5,
} as const;

// A count shown as a button from 0 to `max`. Whole numbers only.
const count = (max: number) =>
  z
    .number({ error: 'validation.required' })
    .int({ error: 'validation.numberRange' })
    .min(0, { error: 'validation.numberRange' })
    .max(max, { error: 'validation.numberRange' });

export const inspectionInputSchema = z.object({
  inspectedOn: isoDate,
  populationFrames: count(INSPECTION_MAX.populationFrames),
  broodFrames: count(INSPECTION_MAX.broodFrames),
  foodSupply: count(INSPECTION_MAX.foodSupply),
  emptyFrames: count(INSPECTION_MAX.emptyFrames),
  queenAge: count(INSPECTION_MAX.queenAge),
  note: noteSchema,
});

export const harvestInputSchema = z.object({
  harvestedOn: isoDate,
  kilograms: z
    .number({ error: 'validation.required' })
    .int({ error: 'validation.kilogramsRange' })
    .min(0, { error: 'validation.kilogramsRange' })
    .max(200, { error: 'validation.kilogramsRange' }),
  note: noteSchema,
});

// The treatment used against varroa: a name of 1 to 60 characters, spaces at the ends removed.
export const treatmentTypeSchema = z
  .string({ error: 'validation.required' })
  .trim()
  .min(1, { error: 'validation.treatmentTypeLength' })
  .max(60, { error: 'validation.treatmentTypeLength' });

export const treatmentInputSchema = z.object({
  treatedOn: isoDate,
  treatmentType: treatmentTypeSchema,
  note: noteSchema,
});

export type TreatmentInput = z.infer<typeof treatmentInputSchema>;
export type TreatmentDraft = z.input<typeof treatmentInputSchema>;

export type InspectionInput = z.infer<typeof inspectionInputSchema>;
export type HarvestInput = z.infer<typeof harvestInputSchema>;
// What a caller may send: a note may be left out, and the schema then stores the empty note.
export type InspectionDraft = z.input<typeof inspectionInputSchema>;
export type HarvestDraft = z.input<typeof harvestInputSchema>;

// Parses `input` with `schema`, or throws a ValidationError for the first failing field.
// `field` names the field when the input is a bare value rather than an object.
export function parseOrThrow<S extends z.ZodType>(schema: S, input: unknown, field = 'input'): z.output<S> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const issue = result.error.issues[0];
  const failing = String(issue.path[0] ?? field);
  const key = issue.message as MessageKey;
  const max = (INSPECTION_MAX as Record<string, number>)[failing] ?? 20;
  const vars = key === 'validation.numberRange' ? { min: 0, max } : undefined;
  throw new ValidationError(failing, key, vars);
}

// True for a calendar date that exists (2026-02-30 does not).
function isRealDate(value: string): boolean {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}
