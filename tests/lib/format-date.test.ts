import { describe, expect, it } from 'vitest';
import { formatDay } from '@/lib/format-date';

describe('formatDay', () => {
  it('shows a stored day as day, month and year without leading zeros', () => {
    expect(formatDay('2026-06-01')).toBe('1/6/2026');
    expect(formatDay('2026-12-22')).toBe('22/12/2026');
  });
});
