// Pure geometry for the statistics charts: no React, no DOM, so it is tested on its own.
// Dates are 'YYYY-MM-DD' strings. They are read as UTC, so a day is always one step and the clock
// changes of the local time zone cannot shift a point.

const MS_PER_DAY = 86_400_000;

// Whole days since 1970-01-01, in UTC.
export function dayNumber(day: string): number {
  const [year, month, date] = day.split('-').map(Number);
  return Math.round(Date.UTC(year, month - 1, date) / MS_PER_DAY);
}

// Oldest first. Returns a new array; the input is not changed. 'YYYY-MM-DD' sorts as text.
export function sortByDay<T extends { day: string }>(points: readonly T[]): T[] {
  return [...points].sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0));
}

// The x position of a value in [min, max]. With one day only (min === max) the point is centred,
// so a single record still draws in the middle of the chart instead of dividing by zero.
export function plotX(value: number, min: number, max: number, width: number): number {
  if (max === min) return width / 2;
  return ((value - min) / (max - min)) * width;
}

// The y position of a value on a scale that runs from 0 at the bottom to `top` at the top.
export function plotY(value: number, top: number, height: number): number {
  return height - (value / top) * height;
}

// Whole-number steps: 1, 2, 5, 10, 20, 50, 100, ... The smallest that keeps the axis to at most
// five intervals, so the labels stay readable on a phone.
const STEP_BASES = [1, 2, 5];
const MAX_INTERVALS = 5;

export function niceTicks(largest: number): { top: number; ticks: number[] } {
  const max = Math.max(1, Math.ceil(largest));
  let step = 1;
  let scale = 1;
  outer: for (;;) {
    for (const base of STEP_BASES) {
      step = base * scale;
      if (Math.ceil(max / step) <= MAX_INTERVALS) break outer;
    }
    scale *= 10;
  }
  const intervals = Math.ceil(max / step);
  const top = intervals * step;
  const ticks = Array.from({ length: intervals + 1 }, (_, index) => index * step);
  return { top, ticks };
}

// Day and month only, as the rest of the app shows dates: '2026-06-01' becomes '1/6'.
export function shortDay(day: string): string {
  const [, month, date] = day.split('-').map(Number);
  return `${date}/${month}`;
}
