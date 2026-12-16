import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { authenticateMatchmaker, changePassword, getSessionVersion, registerMatchmaker } from "./matchmaker-service";

const RUN = Date.now().toString(36);
const email = `password-${RUN}@engagement.test`;
let matchmakerId: string;

beforeAll(async () => {
  ({ id: matchmakerId } = await registerMatchmaker({ name: "חנה", email, password: "first-secret" }));
});

afterAll(async () => {
  await db.matchmaker.delete({ where: { id: matchmakerId } });
  await db.$disconnect();
});

describe("changing the password", () => {
  it("refuses when the current password is wrong", async () => {
    expect(await changePassword(matchmakerId, "wrong-secret", "second-secret")).toBe(false);
    expect(await authenticateMatchmaker(email, "first-secret")).toBe(matchmakerId);
  });

  it("replaces the password and signs out other devices", async () => {
    const before = await getSessionVersion(matchmakerId);
    expect(await changePassword(matchmakerId, "first-secret", "second-secret")).toBe(true);
    expect(await authenticateMatchmaker(email, "first-secret")).toBeNull();
    expect(await authenticateMatchmaker(email, "second-secret")).toBe(matchmakerId);
    expect(await getSessionVersion(matchmakerId)).toBe(before! + 1);
  });
});
