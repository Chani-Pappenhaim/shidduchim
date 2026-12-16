import { describe, expect, it } from "vitest";
import { average, countByMonth, daysBefore } from "./usage-stats";

const now = new Date("2026-12-16T10:00:00Z");

describe("countByMonth", () => {
  it("counts dates into the last months, oldest first, including empty months", () => {
    const dates = [new Date("2026-12-01T00:00:00Z"), new Date("2026-12-15T23:00:00Z"), new Date("2026-10-31T12:00:00Z")];
    expect(countByMonth(dates, now, 3).map(({ key, count }) => [key, count])).toEqual([
      ["2026-10", 1],
      ["2026-11", 0],
      ["2026-12", 2],
    ]);
  });

  it("ignores dates before the first month", () => {
    expect(countByMonth([new Date("2026-01-05T00:00:00Z")], now, 2).every((month) => month.count === 0)).toBe(true);
  });

  it("crosses into the previous year", () => {
    expect(countByMonth([], new Date("2027-01-10T00:00:00Z"), 2).map((month) => month.key)).toEqual(["2026-12", "2027-01"]);
  });
});

describe("helpers", () => {
  it("goes back whole days", () => {
    expect(daysBefore(now, 7).toISOString()).toBe("2026-12-09T10:00:00.000Z");
  });

  it("averages to one decimal and handles nobody", () => {
    expect(average(10, 3)).toBe(3.3);
    expect(average(5, 0)).toBe(0);
  });
});
