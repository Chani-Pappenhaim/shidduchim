import { describe, expect, it } from "vitest";
import { birthDateFromAge, keepAgeEstimate } from "./birth";
import { ageFrom } from "./candidates";

const now = new Date(2026, 11, 30);

describe("birth given as an age", () => {
  it("shows the age that was typed, on any day, and grows a year later", () => {
    for (const day of [now, new Date(2027, 0, 1), new Date(2028, 1, 29)]) expect(ageFrom(birthDateFromAge(22, day), day)).toBe(22);
    expect(ageFrom(birthDateFromAge(22, now), new Date(2027, 11, 30))).toBe(23);
  });

  it("keeps the first estimate when the same age is saved again", () => {
    const saved = { birthKind: "AGE" as const, birthDate: birthDateFromAge(22, new Date(2026, 5, 1)) };
    const same = { birthKind: "AGE" as const, birthDate: birthDateFromAge(22, now) };
    const older = { birthKind: "AGE" as const, birthDate: birthDateFromAge(24, now) };
    expect(keepAgeEstimate(same, saved, now).birthDate).toBe(saved.birthDate);
    expect(keepAgeEstimate(older, saved, now).birthDate).toBe(older.birthDate);
    expect(keepAgeEstimate(same, { birthKind: "DATE", birthDate: saved.birthDate }, now).birthDate).toBe(same.birthDate);
  });
});
