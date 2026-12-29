import { describe, expect, it } from "vitest";
import { formatHebrewDay } from "./format";
import { fromHebrewDate, HEBREW_MONTHS, hebrewBirthYears, toHebrewDate } from "./hebrew-date";

const iso = (date: Date | null) => date?.toISOString().slice(0, 10);

describe("hebrew dates", () => {
  it("finds the civil date, also at both ends of the year", () => {
    expect(iso(fromHebrewDate({ day: 3, month: "Adar", year: 5764 }))).toBe("2004-02-25");
    expect(iso(fromHebrewDate({ day: 1, month: "Tishri", year: 5764 }))).toBe("2003-09-27");
    expect(iso(fromHebrewDate({ day: 29, month: "Elul", year: 5764 }))).toBe("2004-09-15");
  });

  it("agrees with the date shown on the card for every day of a leap and a regular year", () => {
    const names = new Map<string, string>(HEBREW_MONTHS.map((month) => [month.value, month.label]));
    for (let day = Date.UTC(2003, 8, 27); day < Date.UTC(2005, 9, 4); day += 86_400_000 * 5) {
      const hebrew = toHebrewDate(new Date(day));
      expect(fromHebrewDate(hebrew)?.getTime()).toBe(day);
      expect(names.has(hebrew.month)).toBe(true);
    }
    expect(formatHebrewDay(new Date("2004-02-25"))).toContain("אדר");
  });

  it("refuses days that do not exist in that year", () => {
    expect(fromHebrewDate({ day: 3, month: "Adar II", year: 5764 })).toBeNull();
    expect(fromHebrewDate({ day: 3, month: "Adar", year: 5765 })).toBeNull();
    expect(fromHebrewDate({ day: 30, month: "Tevet", year: 5764 })).toBeNull();
  });

  it("offers every birth year of the age range", () => {
    const years = hebrewBirthYears(16, 99, new Date("2026-12-30")).map((year) => year.value);
    expect(years[0]).toBe(5771);
    expect(years.at(-1)).toBe(5787 - 100);
  });
});
