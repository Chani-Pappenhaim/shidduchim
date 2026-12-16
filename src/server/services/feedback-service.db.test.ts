import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { createFeedback } from "./feedback-service";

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
