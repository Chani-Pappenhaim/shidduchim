import { afterAll, describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { getUsageStats } from "./usage-stats-service";

const RUN = Date.now().toString(36);
const created: string[] = [];

afterAll(async () => {
  await db.matchmaker.deleteMany({ where: { id: { in: created } } });
  await db.$disconnect();
});

describe("usage stats", () => {
  it("counts a new, active matchmaker and their candidate", async () => {
    const before = await getUsageStats();
    const { id } = await db.matchmaker.create({ data: { email: `stats-${RUN}@engagement.test`, name: "חנה", passwordHash: "-" } });
    created.push(id);
    await db.candidate.create({ data: { matchmakerId: id, side: "FEMALE", firstName: "שרה", lastName: "כהן" } });
    const after = await getUsageStats();

    expect(after.matchmakers.total).toBe(before.matchmakers.total + 1);
    expect(after.matchmakers.newThisWeek).toBe(before.matchmakers.newThisWeek + 1);
    expect(after.matchmakers.activeThisWeek).toBe(before.matchmakers.activeThisWeek + 1);
    expect(after.totals.candidates).toBe(before.totals.candidates + 1);
    expect(after.signupsByMonth.at(-1)!.count).toBe(before.signupsByMonth.at(-1)!.count + 1);
  });

  it("does not count a matchmaker who signed up but did nothing as active", async () => {
    const before = await getUsageStats();
    const { id } = await db.matchmaker.create({ data: { email: `stats-idle-${RUN}@engagement.test`, name: "לאה", passwordHash: "-" } });
    created.push(id);
    const after = await getUsageStats();
    expect(after.matchmakers.total).toBe(before.matchmakers.total + 1);
    expect(after.matchmakers.activeThisWeek).toBe(before.matchmakers.activeThisWeek);
  });

  it("holds only numbers and month labels, nothing about any one person", async () => {
    const text = JSON.stringify(await getUsageStats());
    expect(text).not.toContain("@");
    expect(text).not.toContain("חנה");
  });
});
