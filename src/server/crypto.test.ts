import { beforeAll, describe, expect, it, vi } from "vitest";
import { decryptField, decryptFile, encryptField, encryptFile, isEncryptedField, isEncryptedFile } from "./crypto";

beforeAll(() => {
  vi.stubEnv("SESSION_SECRET", "x".repeat(40));
  vi.stubEnv("ENCRYPTION_KEY", "ab".repeat(32));
});

describe("field encryption", () => {
  it("hides the text and gets it back", () => {
    const stored = encryptField("050-1234567");
    expect(isEncryptedField(stored)).toBe(true);
    expect(stored).not.toContain("1234567");
    expect(decryptField(stored)).toBe("050-1234567");
  });

  it("gives a different ciphertext each time", () => {
    expect(encryptField("שרה")).not.toBe(encryptField("שרה"));
  });

  it("reads values written before encryption as they are, and does not encrypt twice", () => {
    expect(decryptField("טקסט ישן")).toBe("טקסט ישן");
    const once = encryptField("סוד");
    expect(encryptField(once)).toBe(once);
  });

  it("rejects ciphertext that was tampered with", () => {
    const stored = encryptField("סוד");
    const tampered = stored.slice(0, -2) + (stored.endsWith("A") ? "BB" : "AA");
    expect(() => decryptField(tampered)).toThrow();
  });
});

describe("file encryption", () => {
  it("hides the bytes and gets them back", () => {
    const original = Buffer.from("%PDF-1.7 resume of a candidate");
    const stored = encryptFile(original);
    expect(isEncryptedFile(stored)).toBe(true);
    expect(stored.includes(Buffer.from("resume"))).toBe(false);
    expect(decryptFile(stored).equals(original)).toBe(true);
  });

  it("returns files stored before encryption unchanged, and does not encrypt twice", () => {
    const legacy = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
    expect(decryptFile(legacy).equals(legacy)).toBe(true);
    const once = encryptFile(legacy);
    expect(encryptFile(once).equals(once)).toBe(true);
  });
});
