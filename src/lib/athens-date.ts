// The calendar day in Athens, as YYYY-MM-DD. Records default to this day, so a record saved after
// midnight in Athens is dated to the new day even while UTC still shows the old one.
export function athensToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Athens',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}
