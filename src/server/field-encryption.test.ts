import { beforeAll, describe, expect, it, vi } from "vitest";
import { encryptField, isEncryptedField } from "./crypto";
import { decryptDeep, encryptArgs, encryptData } from "./field-encryption";

vi.mock("@/generated/prisma/client", () => ({ Prisma: { defineExtension: (extension: unknown) => extension } }));

beforeAll(() => {
  vi.stubEnv("SESSION_SECRET", "x".repeat(40));
  vi.stubEnv("ENCRYPTION_KEY", "cd".repeat(32));
});

describe("encryptData", () => {
  it("encrypts only the listed fields and keeps empty values", () => {
    const data = encryptData({ firstName: "שרה", phone: "050-1234567", about: null, email: undefined }, ["phone", "about", "email"]);
    expect(data.firstName).toBe("שרה");
    expect(isEncryptedField(data.phone as string)).toBe(true);
    expect(data.about).toBeNull();
    expect(data.email).toBeUndefined();
  });

  it("handles Prisma's set form and lists of rows", () => {
    const [row] = encryptData([{ body: { set: "הערה" } }], ["body"]);
    expect(isEncryptedField((row.body as { set: string }).set)).toBe(true);
  });
});

describe("encryptArgs", () => {
  it("encrypts both sides of an upsert and leaves other models alone", () => {
    const args = encryptArgs("Candidate", "upsert", { where: { id: "1" }, create: { about: "א" }, update: { about: "ב" } });
    expect(isEncryptedField((args.create as { about: string }).about)).toBe(true);
    expect(isEncryptedField((args.update as { about: string }).about)).toBe(true);
    expect(encryptArgs("Matchmaker", "update", { data: { phone: "050" } })).toEqual({ data: { phone: "050" } });
  });

  it("does not touch reads", () => {
    const args = { where: { id: "1" }, select: { phone: true } };
    expect(encryptArgs("Candidate", "findUnique", args)).toEqual(args);
  });
});

describe("decryptDeep", () => {
  it("decrypts nested results and keeps dates and plain text", () => {
    const when = new Date("2026-12-16T00:00:00Z");
    const result = decryptDeep({ id: "1", createdAt: when, male: { phone: encryptField("050") }, notes: [{ body: encryptField("סוד") }], city: "בני ברק" });
    expect(result).toEqual({ id: "1", createdAt: when, male: { phone: "050" }, notes: [{ body: "סוד" }], city: "בני ברק" });
    expect(result.createdAt).toBeInstanceOf(Date);
  });
});
