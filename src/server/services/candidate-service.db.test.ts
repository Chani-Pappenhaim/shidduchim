import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Side } from "@/generated/prisma/enums";
import { candidateFiltersSchema, candidateSchema } from "@/lib/validation/candidate";
import { db } from "@/server/db";
import { createCandidate, getCandidate, listCandidates, updateCandidate } from "./candidate-service";

const RUN = Date.now().toString(36);
let matchmakerId: string;

beforeAll(async () => {
  ({ id: matchmakerId } = await db.matchmaker.create({
    data: { email: `candidates-${RUN}@engagement.test`, name: "חנה", passwordHash: "-" },
  }));
});

afterAll(async () => {
  await db.matchmaker.delete({ where: { id: matchmakerId } });
  await db.$disconnect();
});

describe("updating a candidate", () => {
  it("clears the fields that were emptied in the form", async () => {
    const base = { side: Side.MALE, firstName: "משה", lastName: RUN };
    const { id } = await createCandidate(matchmakerId, candidateSchema.parse({ ...base, city: "צפת", about: "שקדן" }));
    await updateCandidate(matchmakerId, id, candidateSchema.parse({ ...base, city: "", about: "שקדן מאוד" }));
    const candidate = await getCandidate(matchmakerId, id);
    expect(candidate).toMatchObject({ city: null, about: "שקדן מאוד", status: "AVAILABLE" });
  });

  it("saves the exact address encrypted and keeps an age estimate when the form is saved again", async () => {
    const base = { side: Side.FEMALE, firstName: "רחל", lastName: RUN, address: "הרצל 5, דירה 3", birthKind: "AGE", age: "22" };
    const { id } = await createCandidate(matchmakerId, candidateSchema.parse(base));
    const estimate = new Date(Date.UTC(new Date().getFullYear() - 22, 0, 1));
    await db.candidate.update({ where: { id }, data: { birthDate: estimate } });
    await updateCandidate(matchmakerId, id, candidateSchema.parse(base));
    expect(await getCandidate(matchmakerId, id)).toMatchObject({ address: base.address, birthKind: "AGE", birthDate: estimate });
    const [stored] = await db.$queryRaw<{ address: string }[]>`SELECT "address" FROM "Candidate" WHERE "id" = ${id}`;
    expect(stored.address).not.toContain("הרצל");
  });
});

describe("profession", () => {
  it("is found by search and by its filter", async () => {
    const save = (firstName: string, profession: string) =>
      createCandidate(matchmakerId, candidateSchema.parse({ side: Side.FEMALE, firstName, lastName: `${RUN}p`, profession }));
    await save("לאה", "גרפיקאית");
    await save("שרה", "מורה");
    const found = async (params: Record<string, string>) =>
      (await listCandidates(matchmakerId, Side.FEMALE, candidateFiltersSchema.parse(params))).items.map((c) => c.firstName);
    expect(await found({ profession: "גרפ" })).toEqual(["לאה"]);
    expect(await found({ q: `${RUN}p מורה` })).toEqual(["שרה"]);
  });
});
