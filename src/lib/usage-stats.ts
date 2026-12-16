import { formatMonth } from "./format";

// Anonymous site-wide usage figures: only counts, never who

export const DAY_MS = 24 * 60 * 60 * 1000;

export type MonthCount = { key: string; label: string; count: number };

export function daysBefore(now: Date, days: number): Date {
  return new Date(now.getTime() - days * DAY_MS);
}

// Counts the dates that fall in each of the last `months` calendar months (UTC), oldest first
export function countByMonth(dates: Date[], now: Date, months: number): MonthCount[] {
  const buckets: MonthCount[] = [];
  for (let back = months - 1; back >= 0; back--) {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - back, 1));
    buckets.push({ key: start.toISOString().slice(0, 7), label: formatMonth(start), count: 0 });
  }
  const index = new Map(buckets.map((bucket, i) => [bucket.key, i]));
  for (const date of dates) {
    const i = index.get(date.toISOString().slice(0, 7));
    if (i !== undefined) buckets[i].count++;
  }
  return buckets;
}

// Average rounded to one decimal; zero when there is nobody to divide by
export function average(total: number, count: number): number {
  return count === 0 ? 0 : Math.round((total / count) * 10) / 10;
}
