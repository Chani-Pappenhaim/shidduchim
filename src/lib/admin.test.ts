import { describe, expect, it } from "vitest";
import { isAdminEmail, parseAdminEmails } from "./admin";

describe("admin emails", () => {
  it("reads a comma-separated list, ignoring case, spaces and empty entries", () => {
    expect(parseAdminEmails(" Rachel@Example.com, ,leah@example.com,")).toEqual(new Set(["rachel@example.com", "leah@example.com"]));
  });

  it("has no admins when the setting is missing", () => {
    expect(parseAdminEmails(undefined).size).toBe(0);
    expect(isAdminEmail("rachel@example.com", parseAdminEmails(""))).toBe(false);
  });

  it("recognizes a listed email in any case", () => {
    const admins = parseAdminEmails("rachel@example.com");
    expect(isAdminEmail("RACHEL@example.com", admins)).toBe(true);
    expect(isAdminEmail("leah@example.com", admins)).toBe(false);
  });
});
