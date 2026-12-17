import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { db } from "@/server/db";
import { createFeedback, FEEDBACK_PAGE_SIZE, listAllFeedback, notifyAdminsOfFeedback } from "./feedback-service";

const mail = vi.hoisted(() => ({ enabled: true, sendSystemMail: vi.fn<(message: { to: string }) => Promise<void>>(async () => {}) }));
vi.mock("@/server/mail/system-mailer", () => ({ isSystemMailEnabled: () => mail.enabled, sendSystemMail: mail.sendSystemMail }));
const admins = vi.hoisted(() => ({ value: "boss@admin.test, Second@Admin.test" as string | undefined }));
vi.mock("@/server/env", async (original) => {
  const { env } = await original<typeof import("@/server/env")>();
  return { env: new Proxy(env, { get: (target, key) => (key === "ADMIN_EMAILS" ? admins.value : Reflect.get(target, key)) }) };
});

afterEach(() => {
  mail.sendSystemMail.mockClear();
  mail.enabled = true;
  admins.value = "boss@admin.test, Second@Admin.test";
});

const RUN = Date.now().toString(36);
let matchmakerId: string;

beforeAll(async () => {
  ({ id: matchmakerId } = await db.matchmaker.create({
    data: { email: `feedback-${RUN}@engagement.test`, name: "חנה", passwordHash: "-" },
  }));
});

afterAll(async () => {
  await db.matchmaker.delete({ where: { id: matchmakerId } });
  await db.$disconnect();
});

describe("sending feedback", () => {
  it("stores the message with its sender", async () => {
    await createFeedback(matchmakerId, { kind: "IDEA", message: `רעיון ${RUN}`, page: "/dashboard" });
    const saved = await db.feedback.findMany({ where: { matchmakerId } });
    expect(saved).toMatchObject([{ kind: "IDEA", message: `רעיון ${RUN}`, page: "/dashboard" }]);
  });

  it("is removed together with the matchmaker's account", async () => {
    const other = await db.matchmaker.create({ data: { email: `feedback-gone-${RUN}@engagement.test`, name: "רחל", passwordHash: "-" } });
    await createFeedback(other.id, { kind: "OTHER", message: "שלום" });
    await db.matchmaker.delete({ where: { id: other.id } });
    expect(await db.feedback.count({ where: { matchmakerId: other.id } })).toBe(0);
  });
});

describe("reading all feedback", () => {
  it("lists the newest message first, with its sender", async () => {
    // Explicit times, so the order does not depend on two inserts landing in different milliseconds
    const now = Date.now();
    await db.feedback.create({ data: { matchmakerId, kind: "BUG", message: `ראשון ${RUN}`, createdAt: new Date(now - 60_000) } });
    await db.feedback.create({ data: { matchmakerId, kind: "PRAISE", message: `אחרון ${RUN}`, createdAt: new Date(now + 60_000) } });
    const { items, total } = await listAllFeedback(1);
    const mine = items.filter((item) => item.message.endsWith(RUN));
    expect(mine[0]).toMatchObject({ kind: "PRAISE", message: `אחרון ${RUN}`, matchmaker: { name: "חנה" } });
    expect(mine.findIndex((item) => item.kind === "BUG")).toBeGreaterThan(0);
    expect(total).toBeGreaterThanOrEqual(3);
  });

  it("pages through the messages", async () => {
    const { pageCount, total } = await listAllFeedback(1);
    expect(pageCount).toBe(Math.max(1, Math.ceil(total / FEEDBACK_PAGE_SIZE)));
    expect((await listAllFeedback(pageCount + 1)).items).toEqual([]);
  });
});

describe("alerting the admins", () => {
  it("emails every admin, with replies going to the sender", async () => {
    const sent = await notifyAdminsOfFeedback(matchmakerId, { kind: "BUG", message: "לא נשמר", page: "/reminders" });
    expect(sent).toBe(2);
    expect(mail.sendSystemMail.mock.calls.map(([message]) => message.to).sort()).toEqual(["boss@admin.test", "second@admin.test"]);
    expect(mail.sendSystemMail).toHaveBeenCalledWith(expect.objectContaining({ replyTo: `feedback-${RUN}@engagement.test`, subject: "שדכונס: משהו לא עובד מחנה" }));
  });

  it("sends nothing without admins or without mail", async () => {
    admins.value = undefined;
    expect(await notifyAdminsOfFeedback(matchmakerId, { kind: "IDEA", message: "רעיון" })).toBe(0);
    admins.value = "boss@admin.test";
    mail.enabled = false;
    expect(await notifyAdminsOfFeedback(matchmakerId, { kind: "IDEA", message: "רעיון" })).toBe(0);
    expect(mail.sendSystemMail).not.toHaveBeenCalled();
  });
});
