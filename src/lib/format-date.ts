// A stored day (YYYY-MM-DD) shown as the owner reads it: day/month/year, without leading zeros.
export function formatDay(value: string): string {
  const [year, month, day] = value.split('-');
  return `${Number(day)}/${Number(month)}/${year}`;
}
