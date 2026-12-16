import { describe, expect, it } from "vitest";
import { changePasswordSchema, deleteAccountSchema } from "./matchmaker";

const valid = { currentPassword: "old-secret", newPassword: "new-secret-1", confirmPassword: "new-secret-1" };

describe("changePasswordSchema", () => {
  it("accepts a new password that is confirmed", () => {
    expect(changePasswordSchema.safeParse(valid).success).toBe(true);
  });

  it.each([
    ["a short new password", { newPassword: "short", confirmPassword: "short" }, "newPassword"],
    ["a confirmation that does not match", { confirmPassword: "something-else" }, "confirmPassword"],
    ["a new password equal to the current one", { newPassword: "old-secret", confirmPassword: "old-secret" }, "newPassword"],
  ])("rejects %s", (_, change, field) => {
    const result = changePasswordSchema.safeParse({ ...valid, ...change });
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.path[0])).toContain(field);
  });
});

describe("deleteAccountSchema", () => {
  it("needs the password to confirm", () => {
    expect(deleteAccountSchema.safeParse({ password: "" }).success).toBe(false);
    expect(deleteAccountSchema.safeParse({ password: "secret" }).success).toBe(true);
  });
});
