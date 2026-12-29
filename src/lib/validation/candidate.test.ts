import { describe, expect, it } from "vitest";
import { candidateFiltersSchema, countFilters, hasFilters } from "./candidate";

const parse = (params: Record<string, string>) => candidateFiltersSchema.parse(params);

describe("candidate filters", () => {
  it("counts the filters of the panel without the text search", () => {
    expect(countFilters(parse({ q: "רחל" }))).toBe(0);
    expect(countFilters(parse({ q: "רחל", status: "AVAILABLE", minAge: "20", city: "אשדוד" }))).toBe(3);
  });

  it("ignores empty and out of range values, which the form may send", () => {
    const filters = parse({ q: "", status: "", minAge: "5", maxHeight: "abc", city: " " });
    expect(countFilters(filters)).toBe(0);
    expect(hasFilters(filters)).toBe(false);
  });
});
