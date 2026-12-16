import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { RESET_TTL_MINUTES } from "@/lib/password-reset";
import { db } from "@/server/db";
import { sendSystemMail } from "@/server/mail/system-mailer";
import { authenticateMatchmaker, getSessionVersion, registerMatchmaker } from "./matchmaker-service";
import { isResetTokenValid, pruneExpiredPasswordResets, requestPasswordReset, resetPassword } from "./password-reset-service";

vi.mock("@/server/mail/system-mailer", () => ({ sendSystemMail: vi.fn() }));

const RUN = Date.now().toString(36);
const email = `reset-${RUN}@engagement.test`;
let matchmakerId: string;

// The token from the link in the last email sent
function mailedToken(): string {
  const { text } = vi.mocked(sendSystemMail).mock.lastCall![0];
  return new URL(text.match(/https?:\/\/\S+reset-password\?token=[^\s)]+/)![0]).searchParams.get("token")!;
}

beforeAll(async () => {
  ({ id: matchmakerId } = await registerMatchmaker({ name: "חנה", email, password: "old-secret-1" }));
});

beforeEach(() => vi.mocked(sendSystemMail).mockClear());

afterAll(async () => {
  await db.matchmaker.delete({ where: { id: matchmakerId } });
  await db.$disconnect();
});

describe("forgot password", () => {
  it("sends nothing for an email without an account", async () => {
    await requestPasswordReset(`nobody-${RUN}@engagement.test`);
    expect(sendSystemMail).not.toHaveBeenCalled();
  });

  it("mails a link that sets a new password once and signs out every device", async () => {
    await requestPasswordReset(email);
    expect(vi.mocked(sendSystemMail).mock.lastCall![0].to).toBe(email);
    const token = mailedToken();
    const before = await getSessionVersion(matchmakerId);

    expect(await isResetTokenValid(token)).toBe(true);
    expect(await resetPassword(token, "new-secret-1")).toBe(true);
    expect(await authenticateMatchmaker(email, "new-secret-1")).toBe(matchmakerId);
    expect(await authenticateMatchmaker(email, "old-secret-1")).toBeNull();
    expect(await getSessionVersion(matchmakerId)).toBe(before! + 1);

    expect(await isResetTokenValid(token)).toBe(false);
    expect(await resetPassword(token, "third-secret-1")).toBe(false);
  });

  it("invalidates earlier links once one is used", async () => {
    await requestPasswordReset(email);
    const first = mailedToken();
    await requestPasswordReset(email);
    const second = mailedToken();
    expect(await resetPassword(second, "fourth-secret-1")).toBe(true);
    expect(await resetPassword(first, "fifth-secret-1")).toBe(false);
  });

  it("refuses an expired link and a made-up one, and prunes expired links", async () => {
    const requestedAt = new Date(Date.now() - (RESET_TTL_MINUTES + 1) * 60_000);
    await requestPasswordReset(email, requestedAt);
    const token = mailedToken();
    expect(await resetPassword(token, "sixth-secret-1")).toBe(false);
    expect(await resetPassword("made-up-token", "sixth-secret-1")).toBe(false);
    expect(await pruneExpiredPasswordResets()).toBeGreaterThanOrEqual(1);
    expect(await db.passwordReset.count({ where: { matchmakerId, expiresAt: { lt: new Date() } } })).toBe(0);
  });
});
