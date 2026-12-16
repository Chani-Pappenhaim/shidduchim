import { getCloudflareContext } from "@opennextjs/cloudflare";
import { PrismaD1 } from "@prisma/adapter-d1";
import { afterAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@/generated/prisma/client";
import { db } from "@/server/db";
import { isEncryptedField } from "./crypto";

const RUN = Date.now().toString(36);
// A client without the extension, to see what is actually stored
const raw = new PrismaClient({ adapter: new PrismaD1(getCloudflareContext().env.DB) });
let matchmakerId = "";

afterAll(async () => {
  if (matchmakerId) await db.matchmaker.delete({ where: { id: matchmakerId } });
  await db.$disconnect();
  await raw.$disconnect();
});

describe("field encryption in the database", () => {
  it("stores candidate details and notes encrypted and reads them back in plain text", async () => {
    ({ id: matchmakerId } = await db.matchmaker.create({ data: { email: `enc-${RUN}@engagement.test`, name: "חנה", passwordHash: "-" } }));
    const candidate = await db.candidate.create({
      data: { matchmakerId, side: "FEMALE", firstName: "שרה", lastName: "כהן", phone: "050-1234567", about: "בת טובה", city: "בני ברק" },
    });
    await db.privateNote.create({ data: { candidateId: candidate.id, body: "הערה פרטית" } });

    const stored = await raw.candidate.findUniqueOrThrow({ where: { id: candidate.id }, include: { notes: true } });
    expect(isEncryptedField(stored.phone!)).toBe(true);
    expect(isEncryptedField(stored.about!)).toBe(true);
    expect(isEncryptedField(stored.notes[0].body)).toBe(true);
    // Search and filter fields stay readable
    expect(stored.firstName).toBe("שרה");
    expect(stored.city).toBe("בני ברק");

    const read = await db.candidate.findUniqueOrThrow({ where: { id: candidate.id }, include: { notes: true } });
    expect(read.phone).toBe("050-1234567");
    expect(read.about).toBe("בת טובה");
    expect(read.notes[0].body).toBe("הערה פרטית");
  });

  it("encrypts updates and still reads old plain values", async () => {
    const { id } = await raw.candidate.create({ data: { matchmakerId, side: "MALE", firstName: "משה", lastName: "לוי", phone: "052-7654321" } });
    expect((await db.candidate.findUniqueOrThrow({ where: { id } })).phone).toBe("052-7654321");

    await db.candidate.update({ where: { id }, data: { lookingFor: "בחורה רצינית" } });
    const stored = await raw.candidate.findUniqueOrThrow({ where: { id } });
    expect(isEncryptedField(stored.lookingFor!)).toBe(true);
    expect((await db.candidate.findUniqueOrThrow({ where: { id } })).lookingFor).toBe("בחורה רצינית");
  });
});
