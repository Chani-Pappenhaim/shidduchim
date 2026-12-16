import { getCloudflareContext } from "@opennextjs/cloudflare";
import { PrismaD1 } from "@prisma/adapter-d1";
import { afterAll, describe, expect, it, vi } from "vitest";
import { PrismaClient } from "@/generated/prisma/client";
import { isEncryptedField } from "@/server/crypto";
import { db } from "@/server/db";
import { encryptOldData } from "./encryption-backfill-service";

const encryptInPlace = vi.hoisted(() => vi.fn(async () => true));
vi.mock("@/server/storage", () => ({ storage: { encryptInPlace } }));

const RUN = Date.now().toString(36);
const raw = new PrismaClient({ adapter: new PrismaD1(getCloudflareContext().env.DB) });
let matchmakerId = "";

afterAll(async () => {
  if (matchmakerId) await db.matchmaker.delete({ where: { id: matchmakerId } });
  await db.$disconnect();
  await raw.$disconnect();
});

describe("encryptOldData", () => {
  it("encrypts details, notes and files saved in the clear, then finds nothing left", async () => {
    ({ id: matchmakerId } = await raw.matchmaker.create({ data: { email: `backfill-${RUN}@engagement.test`, name: "חנה", passwordHash: "-" } }));
    const updatedAt = new Date("2026-01-01T00:00:00Z");
    const candidate = await raw.candidate.create({
      data: { matchmakerId, side: "MALE", firstName: "משה", lastName: "לוי", phone: "052-1111111", parentsInfo: "אבא רב", updatedAt },
    });
    await raw.privateNote.create({ data: { candidateId: candidate.id, body: "הערה ישנה" } });
    await raw.candidateFile.create({ data: { candidateId: candidate.id, kind: "RESUME", storageKey: `old-${RUN}.pdf`, originalName: "r.pdf", mimeType: "application/pdf", sizeBytes: 1 } });

    let result = await encryptOldData();
    while (result.candidates || result.notes || result.files) result = await encryptOldData();

    const stored = await raw.candidate.findUniqueOrThrow({ where: { id: candidate.id }, include: { notes: true, files: true } });
    expect(isEncryptedField(stored.phone!)).toBe(true);
    expect(isEncryptedField(stored.parentsInfo!)).toBe(true);
    expect(stored.email).toBeNull();
    expect(stored.updatedAt).toEqual(updatedAt);
    expect(isEncryptedField(stored.notes[0].body)).toBe(true);
    expect(stored.files[0].encrypted).toBe(true);
    expect(encryptInPlace).toHaveBeenCalledWith(`old-${RUN}.pdf`);

    const read = await db.candidate.findUniqueOrThrow({ where: { id: candidate.id } });
    expect(read.phone).toBe("052-1111111");
    expect(read.parentsInfo).toBe("אבא רב");
  });
});
