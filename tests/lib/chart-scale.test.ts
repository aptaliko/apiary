import { describe, expect, it } from 'vitest';
import { dayNumber, niceTicks, plotX, plotY, shortDay, sortByDay } from '@/lib/chart-scale';

describe('dayNumber', () => {
  it('counts days from 1970-01-01 in UTC, so a day is always one step', () => {
    expect(dayNumber('1970-01-01')).toBe(0);
    expect(dayNumber('1970-01-02')).toBe(1);
    // The clocks change in Athens on 29 March 2026: the count still moves by exactly one day.
    expect(dayNumber('2026-03-29') - dayNumber('2026-03-28')).toBe(1);
    expect(dayNumber('2026-03-30') - dayNumber('2026-03-28')).toBe(2);
  });
});

describe('sortByDay', () => {
  it('returns the points oldest first, without changing the array it was given', () => {
    const input = [
      { day: '2026-06-10', value: 3 },
      { day: '2026-05-02', value: 1 },
      { day: '2026-06-01', value: 2 },
    ];
    const sorted = sortByDay(input);
    expect(sorted.map((point) => point.day)).toEqual(['2026-05-02', '2026-06-01', '2026-06-10']);
    expect(input[0].day).toBe('2026-06-10');
  });
});

describe('plotX', () => {
  it('places a point by its real date, not by its position in the list', () => {
    const first = dayNumber('2026-06-01');
    const last = dayNumber('2026-06-11');
    // Day 1 of 10 is one tenth of the way across, even when it is the second of only three points.
    expect(plotX(first + 1, first, last, 100)).toBeCloseTo(10);
    expect(plotX(first + 5, first, last, 100)).toBeCloseTo(50);
    expect(plotX(last, first, last, 100)).toBeCloseTo(100);
  });

  it('centres a single point or several points on the same day, instead of dividing by zero', () => {
    const day = dayNumber('2026-06-01');
    expect(plotX(day, day, day, 100)).toBe(50);
    expect(Number.isNaN(plotX(day, day, day, 100))).toBe(false);
  });
});

describe('plotY', () => {
  it('puts zero at the bottom and the top of the scale at the top', () => {
    expect(plotY(0, 20, 120)).toBe(120);
    expect(plotY(20, 20, 120)).toBe(0);
    expect(plotY(5, 20, 120)).toBeCloseTo(90);
  });
});

describe('niceTicks', () => {
  it('starts at zero and uses whole numbers', () => {
    const { ticks } = niceTicks(7);
    expect(ticks[0]).toBe(0);
    expect(ticks.every((tick) => Number.isInteger(tick))).toBe(true);
  });

  it('covers the largest value and keeps the ticks few', () => {
    const { top, ticks } = niceTicks(7);
    expect(top).toBeGreaterThanOrEqual(7);
    expect(ticks.at(-1)).toBe(top);
    expect(ticks.length).toBeLessThanOrEqual(6);
  });

  it('uses the step that reads well for the inspection scale of twenty', () => {
    expect(niceTicks(20)).toEqual({ top: 20, ticks: [0, 5, 10, 15, 20] });
  });

  it('still gives a scale when every value is zero', () => {
    const { top, ticks } = niceTicks(0);
    expect(top).toBe(1);
    expect(ticks).toEqual([0, 1]);
  });

  it('handles the kilogram scale up to two hundred', () => {
    const { top, ticks } = niceTicks(200);
    expect(top).toBe(200);
    expect(ticks.length).toBeLessThanOrEqual(6);
  });
});

describe('shortDay', () => {
  it('shows day and month, without leading zeros or the year', () => {
    expect(shortDay('2026-06-01')).toBe('1/6');
    expect(shortDay('2026-12-25')).toBe('25/12');
  });
});
