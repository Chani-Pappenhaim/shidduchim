import { hebrewNumeral } from "./format";

// Hebrew calendar dates picked in forms. Whole days are UTC midnight, as everywhere else

// Values are the month names the runtime's calendar uses; Adar I and II exist only in leap years, Adar only in the others
export const HEBREW_MONTHS = [
  { value: "Tishri", label: "תשרי" },
  { value: "Heshvan", label: "חשוון" },
  { value: "Kislev", label: "כסלו" },
  { value: "Tevet", label: "טבת" },
  { value: "Shevat", label: "שבט" },
  { value: "Adar", label: "אדר" },
  { value: "Adar I", label: "אדר א׳" },
  { value: "Adar II", label: "אדר ב׳" },
  { value: "Nisan", label: "ניסן" },
  { value: "Iyar", label: "אייר" },
  { value: "Sivan", label: "סיוון" },
  { value: "Tamuz", label: "תמוז" },
  { value: "Av", label: "אב" },
  { value: "Elul", label: "אלול" },
] as const;

export type HebrewDate = { day: number; month: string; year: number };

const DAY_MS = 86_400_000;
const LONGEST_YEAR_DAYS = 385;
// Hebrew years start in the autumn of the civil year this many years earlier
const CIVIL_YEAR_OFFSET = 3761;

const formatter = new Intl.DateTimeFormat("en-u-ca-hebrew", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function toHebrewDate(date: Date): HebrewDate {
  const parts = formatter.formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return { day: Number(part("day")), month: part("month"), year: Number(part("year")) };
}

// The civil date of a Hebrew one, or null when that year has no such day
export function fromHebrewDate({ day, month, year }: HebrewDate): Date | null {
  const start = Date.UTC(year - CIVIL_YEAR_OFFSET, 8, 1);
  // The new year falls by early October, so the search also covers the weeks before it
  for (let i = 0; i < LONGEST_YEAR_DAYS + 40; i++) {
    const date = new Date(start + i * DAY_MS);
    const hebrew = toHebrewDate(date);
    if (hebrew.year === year && hebrew.month === month && hebrew.day === day) return date;
  }
  return null;
}

export const HEBREW_DAYS = Array.from({ length: 30 }, (_, i) => ({ value: i + 1, label: hebrewNumeral(i + 1) }));

// Birth years of people in the given age range, latest first
export function hebrewBirthYears(minAge: number, maxAge: number, now = new Date()) {
  const current = toHebrewDate(now).year;
  return Array.from({ length: maxAge - minAge + 2 }, (_, i) => current - minAge - i).map((value) => ({ value, label: hebrewNumeral(value) }));
}
