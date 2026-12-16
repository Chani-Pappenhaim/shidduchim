import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { db } from "@/server/db";
import { deleteMatchmakerAccount } from "./account-service";
import { removeStoredFiles } from "./candidate-file-service";
import { authenticateMatchmaker, registerMatchmaker } from "./matchmaker-service";

// Stored files are checked by the keys handed to storage, without touching a real bucket
vi.mock("./candidate-file-service", () => ({ removeStoredFiles: vi.fn(async () => {}) }));

const RUN = Date.now().toString(36);
const email = `delete-${RUN}@engagement.test`;
let matchmakerId: string;
let candidateId: string;

beforeAll(async () => {
  ({ id: matchmakerId } = await registerMatchmaker({ name: "חנה", email, password: "delete-secret" }));
  ({ id: candidateId } = await db.candidate.create({ data: { matchmakerId, side: "MALE", firstName: "משה", lastName: "לוי" } }));
  await db.candidateFile.create({
    data: { candidateId, kind: "PHOTO", storageKey: `photo-${RUN}`, originalName: "a.jpg", mimeType: "image/jpeg", sizeBytes: 1 },
  });
  await db.reminder.create({ data: { matchmakerId, candidateId, title: "לחזור", dueAt: new Date() } });
  await db.feedback.create({ data: { matchmakerId, kind: "IDEA", message: "רעיון" } });
});

afterAll(async () => {
  await db.matchmaker.deleteMany({ where: { id: matchmakerId } });
  await db.$disconnect();
});

describe("deleting an account", () => {
  it("refuses with a wrong password and keeps everything", async () => {
    expect(await deleteMatchmakerAccount(matchmakerId, "wrong-secret")).toBe(false);
    expect(await db.candidate.count({ where: { matchmakerId } })).toBe(1);
    expect(removeStoredFiles).not.toHaveBeenCalled();
  });

  it("removes the matchmaker, their data and their stored files", async () => {
    expect(await deleteMatchmakerAccount(matchmakerId, "delete-secret")).toBe(true);
    expect(await db.matchmaker.count({ where: { id: matchmakerId } })).toBe(0);
    expect(await db.candidate.count({ where: { matchmakerId } })).toBe(0);
    expect(await db.candidateFile.count({ where: { candidateId } })).toBe(0);
    expect(await db.reminder.count({ where: { matchmakerId } })).toBe(0);
    expect(await db.feedback.count({ where: { matchmakerId } })).toBe(0);
    expect(removeStoredFiles).toHaveBeenCalledWith([`photo-${RUN}`]);
    expect(await authenticateMatchmaker(email, "delete-secret")).toBeNull();
  });
});

describe("deleting an account when storage fails", () => {
  it("still deletes the account", async () => {
    const { id } = await registerMatchmaker({ name: "רחל", email: `delete-storage-${RUN}@engagement.test`, password: "delete-secret" });
    vi.mocked(removeStoredFiles).mockRejectedValueOnce(new Error("storage is down"));
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    expect(await deleteMatchmakerAccount(id, "delete-secret")).toBe(true);
    expect(await db.matchmaker.count({ where: { id } })).toBe(0);
  });
});
