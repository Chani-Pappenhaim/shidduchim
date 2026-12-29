import { describe, expect, it } from "vitest";
import { ageFrom } from "@/lib/candidates";
import { candidateFiltersSchema, candidateSchema, countFilters, hasFilters } from "./candidate";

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

describe("candidate birth", () => {
  const save = (fields: Record<string, string>) => candidateSchema.safeParse({ side: "MALE", firstName: "משה", lastName: "כהן", ...fields });
  const birth = (fields: Record<string, string>) => {
    const { birthDate, birthKind } = save(fields).data!;
    return [birthKind, birthDate?.toISOString().slice(0, 10)];
  };

  it("takes a civil date, a Hebrew date or nothing", () => {
    expect(birth({ birthDate: "2004-02-25" })).toEqual(["DATE", "2004-02-25"]);
    expect(birth({ birthKind: "HEBREW", hebrewDay: "3", hebrewMonth: "Adar", hebrewYear: "5764" })).toEqual(["HEBREW", "2004-02-25"]);
    expect(birth({ birthKind: "HEBREW", hebrewDay: "", hebrewMonth: "", hebrewYear: "" })).toEqual(["HEBREW", undefined]);
    expect(birth({ birthKind: "AGE", age: "" })).toEqual(["AGE", undefined]);
  });

  it("takes an age alone and stores no form-only fields", () => {
    const { data } = save({ birthKind: "AGE", age: "22" });
    expect(ageFrom(data!.birthDate)).toBe(22);
    expect(Object.keys(data!)).not.toEqual(expect.arrayContaining(["age"]));
    expect(Object.keys(data!)).not.toEqual(expect.arrayContaining(["hebrewDay"]));
  });

  it("explains a partial or impossible Hebrew date", () => {
    const message = (fields: Record<string, string>) => save({ birthKind: "HEBREW", ...fields }).error?.issues[0];
    expect(message({ hebrewDay: "3" })).toMatchObject({ path: ["hebrewDay"], message: expect.stringContaining("יום, חודש ושנה") });
    expect(message({ hebrewDay: "3", hebrewMonth: "Adar", hebrewYear: "5765" })?.message).toContain("אדר א׳");
  });
});
