import { describe, expect, it } from "vitest";
import { changePasswordSchema, deleteAccountSchema, forgotPasswordSchema, registerSchema, resetPasswordSchema } from "./matchmaker";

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

describe("registerSchema", () => {
  const account = { name: "רחל", email: "rachel@example.com", password: "new-secret-1" };

  it("opens an account only when the terms were accepted", () => {
    expect(registerSchema.safeParse({ ...account, acceptTerms: "on" }).success).toBe(true);
    expect(registerSchema.safeParse(account).error?.issues.map((issue) => issue.path[0])).toEqual(["acceptTerms"]);
  });
});

describe("deleteAccountSchema", () => {
  it("needs the password to confirm", () => {
    expect(deleteAccountSchema.safeParse({ password: "" }).success).toBe(false);
    expect(deleteAccountSchema.safeParse({ password: "secret" }).success).toBe(true);
  });
});

describe("forgotPasswordSchema", () => {
  it("normalizes the email and rejects a malformed one", () => {
    expect(forgotPasswordSchema.parse({ email: " Rachel@Example.com " })).toEqual({ email: "rachel@example.com" });
    expect(forgotPasswordSchema.safeParse({ email: "not-an-email" }).success).toBe(false);
  });
});

describe("resetPasswordSchema", () => {
  const valid = { token: "abc", newPassword: "new-secret-1", confirmPassword: "new-secret-1" };

  it("accepts a confirmed new password with its link token", () => {
    expect(resetPasswordSchema.safeParse(valid).success).toBe(true);
  });

  it.each([
    ["a missing token", { token: "" }, "token"],
    ["a short password", { newPassword: "short", confirmPassword: "short" }, "newPassword"],
    ["a confirmation that does not match", { confirmPassword: "other-secret" }, "confirmPassword"],
  ])("rejects %s", (_, change, field) => {
    const result = resetPasswordSchema.safeParse({ ...valid, ...change });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual([field]);
  });
});
