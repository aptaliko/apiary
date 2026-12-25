import { describe, expect, it } from 'vitest';
import { takeAttempt } from '@/lib/attempt-limit';

const MINUTE = 60 * 1000;

describe('takeAttempt', () => {
  it('allows five attempts a minute from one address, then refuses', () => {
    const now = 1_000_000;
    for (let i = 0; i < 5; i++) expect(takeAttempt('1.2.3.4', now)).toBe(true);
    expect(takeAttempt('1.2.3.4', now)).toBe(false);
  });

  it('allows attempts again once the minute has passed', () => {
    const now = 1_000_000;
    for (let i = 0; i < 5; i++) takeAttempt('1.2.3.4', now);
    expect(takeAttempt('1.2.3.4', now + MINUTE + 1)).toBe(true);
  });

  it('counts each address on its own', () => {
    const now = 1_000_000;
    for (let i = 0; i < 5; i++) takeAttempt('1.2.3.4', now);
    expect(takeAttempt('5.6.7.8', now)).toBe(true);
  });
});
