import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MAX_PHOTOS } from "@/lib/files";
import { db } from "@/server/db";
import { storage } from "@/server/storage";
import { assertPhotoRoom, deleteCandidateFile, setPrimaryPhoto, uploadCandidateFile } from "./candidate-file-service";
import { getCandidate, getCandidateSummary } from "./candidate-service";

vi.mock("@/server/storage", () => ({ storage: { put: vi.fn(async () => {}), remove: vi.fn(async () => {}) } }));

const RUN = Date.now().toString(36);
let matchmakerId: string;
let otherMatchmakerId: string;
let candidateId: string;

const photo = (name: string) => new File(["x"], name, { type: "image/jpeg" });
const resume = (name: string) => new File(["x"], name, { type: "application/pdf" });
const photos = async () => (await getCandidate(matchmakerId, candidateId))!.files.filter((file) => file.kind === "PHOTO");
const names = async () => (await photos()).map((file) => file.originalName);
const primaries = async () => (await photos()).filter((file) => file.isPrimary).map((file) => file.originalName);

beforeAll(async () => {
  const create = (name: string) => db.matchmaker.create({ data: { email: `${name}-${RUN}@engagement.test`, name, passwordHash: "-" } });
  ({ id: matchmakerId } = await create("files"));
  ({ id: otherMatchmakerId } = await create("files-other"));
});

beforeEach(async () => {
  vi.clearAllMocks();
  ({ id: candidateId } = await db.candidate.create({ data: { matchmakerId, side: "MALE", firstName: "משה", lastName: RUN } }));
});

afterAll(async () => {
  await db.matchmaker.deleteMany({ where: { id: { in: [matchmakerId, otherMatchmakerId] } } });
  await db.$disconnect();
});

describe("candidate photos", () => {
  it("adds photos next to each other, the first being the main one", async () => {
    for (const name of ["a.jpg", "b.jpg"]) await uploadCandidateFile(matchmakerId, candidateId, "PHOTO", photo(name));
    expect(await names()).toEqual(["a.jpg", "b.jpg"]);
    expect(await primaries()).toEqual(["a.jpg"]);
    expect(storage.remove).not.toHaveBeenCalled();
  });

  it("switches the main photo, which cards then show alone", async () => {
    for (const name of ["a.jpg", "b.jpg"]) await uploadCandidateFile(matchmakerId, candidateId, "PHOTO", photo(name));
    const second = (await photos())[1];
    await setPrimaryPhoto(matchmakerId, second.id);
    expect(await names()).toEqual(["b.jpg", "a.jpg"]);
    expect(await primaries()).toEqual(["b.jpg"]);
    expect((await getCandidateSummary(matchmakerId, candidateId))!.files).toEqual([{ id: second.id }]);
  });

  it("makes another photo the main one when the main is deleted", async () => {
    for (const name of ["a.jpg", "b.jpg"]) await uploadCandidateFile(matchmakerId, candidateId, "PHOTO", photo(name));
    await deleteCandidateFile(matchmakerId, (await photos())[0].id);
    expect(await primaries()).toEqual(["b.jpg"]);
    expect(storage.remove).toHaveBeenCalledTimes(1);
  });

  it("leaves another matchmaker's photos alone", async () => {
    for (const name of ["a.jpg", "b.jpg"]) await uploadCandidateFile(matchmakerId, candidateId, "PHOTO", photo(name));
    const second = (await photos())[1];
    await setPrimaryPhoto(otherMatchmakerId, second.id);
    await deleteCandidateFile(otherMatchmakerId, second.id);
    await expect(uploadCandidateFile(otherMatchmakerId, candidateId, "PHOTO", photo("c.jpg"))).rejects.toThrow();
    expect(await names()).toEqual(["a.jpg", "b.jpg"]);
    expect(await primaries()).toEqual(["a.jpg"]);
  });

  it("limits how many photos a candidate has", async () => {
    await uploadCandidateFile(matchmakerId, candidateId, "PHOTO", photo("a.jpg"));
    await expect(assertPhotoRoom(matchmakerId, candidateId, MAX_PHOTOS)).rejects.toThrow(String(MAX_PHOTOS));
    await expect(assertPhotoRoom(matchmakerId, candidateId, MAX_PHOTOS - 1)).resolves.toBeUndefined();
    await expect(assertPhotoRoom(matchmakerId, null, MAX_PHOTOS + 1)).rejects.toThrow(String(MAX_PHOTOS));
  });
});

describe("resume", () => {
  it("replaces the previous one", async () => {
    for (const name of ["old.pdf", "new.pdf"]) await uploadCandidateFile(matchmakerId, candidateId, "RESUME", resume(name));
    const files = (await getCandidate(matchmakerId, candidateId))!.files;
    expect(files.map((file) => file.originalName)).toEqual(["new.pdf"]);
    expect(storage.remove).toHaveBeenCalledTimes(1);
  });
});
