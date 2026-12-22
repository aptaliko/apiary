// A harvest's kilograms run from 0 to 200 (spec 7.3). The stepper moves by whole kilograms.
export const KILOGRAMS_MIN = 0;
export const KILOGRAMS_MAX = 200;

export function clampKilograms(value: number): number {
  return Math.min(KILOGRAMS_MAX, Math.max(KILOGRAMS_MIN, value));
}

export function stepKilograms(value: number, delta: -5 | -1 | 1 | 5): number {
  return clampKilograms(value + delta);
}
