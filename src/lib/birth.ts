import { BirthKind } from "@/generated/prisma/enums";
import { ageFrom } from "./candidates";

// A candidate's birth is given as a civil date, a Hebrew date or just an age. All are stored as a date, so age filters work alike

export const MIN_AGE = 16;
export const MAX_AGE = 99;

export const BIRTH_KIND_LABELS: Record<BirthKind, string> = {
  DATE: "תאריך לועזי",
  HEBREW: "תאריך עברי",
  AGE: "גיל בלבד",
};

type Birth = { birthKind: BirthKind; birthDate?: Date | null };

// Estimated birth date of someone who gave only an age; the age then grows by itself over the years
export function birthDateFromAge(age: number, now = new Date()): Date {
  return new Date(Date.UTC(now.getFullYear() - age, now.getMonth(), 1));
}

// Saving a form again with the same age keeps the first estimate, otherwise the age would never grow
export function keepAgeEstimate<T extends Birth>(input: T, saved: Birth, now = new Date()): T {
  const sameAge = input.birthKind === BirthKind.AGE && saved.birthKind === BirthKind.AGE && ageFrom(input.birthDate, now) === ageFrom(saved.birthDate, now);
  return sameAge ? { ...input, birthDate: saved.birthDate } : input;
}
