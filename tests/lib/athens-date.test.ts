import { describe, expect, it } from 'vitest';
import { athensToday } from '@/lib/athens-date';

describe('athensToday', () => {
  it('returns the Athens day, not the UTC day, late in the Athens evening', () => {
    // 22:30 UTC on 21 December is 00:30 on 22 December in Athens (UTC+2 in winter).
    expect(athensToday(new Date('2026-12-21T22:30:00Z'))).toBe('2026-12-22');
  });

  it('returns the same Athens day before midnight in Athens', () => {
    expect(athensToday(new Date('2026-12-21T21:30:00Z'))).toBe('2026-12-21');
  });
});
