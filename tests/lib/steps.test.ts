import { describe, expect, it } from 'vitest';
import { clampKilograms, stepKilograms } from '@/lib/steps';

describe('kilogram steps', () => {
  it('adds a step and stops at the top of the range', () => {
    expect(stepKilograms(198, 5)).toBe(200);
  });

  it('subtracts a step and stops at zero', () => {
    expect(stepKilograms(2, -5)).toBe(0);
    expect(stepKilograms(0, -1)).toBe(0);
  });

  it('adds one kilogram in the middle of the range', () => {
    expect(stepKilograms(12, 1)).toBe(13);
  });

  it('clamps a value above the range to 200', () => {
    expect(clampKilograms(250)).toBe(200);
  });
});
