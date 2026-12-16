import { describe, expect, it } from "vitest";
import { RESET_TTL_MINUTES, resetExpiry, resetMail } from "./password-reset";

describe("password reset", () => {
  it("expires the link after its lifetime", () => {
    const now = new Date("2026-12-16T10:00:00Z");
    expect(resetExpiry(now).getTime() - now.getTime()).toBe(RESET_TTL_MINUTES * 60_000);
  });

  it("mails the link with its lifetime", () => {
    const mail = resetMail("רחל", "https://example.com/reset-password?token=abc");
    expect(mail.text).toContain("https://example.com/reset-password?token=abc");
    expect(mail.text).toContain(`${RESET_TTL_MINUTES} דקות`);
    expect(mail.html).toContain('href="https://example.com/reset-password?token=abc"');
  });
});
