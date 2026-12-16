import { beforeAll, describe, expect, it, vi } from "vitest";
import { isEncryptedFile } from "@/server/crypto";
import { encryptedStorage } from "./encrypted-storage";
import type { FileStorage } from "./types";

beforeAll(() => {
  vi.stubEnv("SESSION_SECRET", "x".repeat(40));
  vi.stubEnv("ENCRYPTION_KEY", "ef".repeat(32));
});

function memoryStorage() {
  const files = new Map<string, Buffer>();
  const storage: FileStorage = {
    put: async (key, data) => void files.set(key, data),
    get: async (key) => files.get(key) ?? null,
    remove: async (key) => void files.delete(key),
  };
  return { files, storage };
}

describe("encryptedStorage", () => {
  it("stores only ciphertext and returns the original bytes", async () => {
    const { files, storage } = memoryStorage();
    const encrypted = encryptedStorage(storage);
    const original = Buffer.from("%PDF resume");
    await encrypted.put("a.pdf", original);
    expect(isEncryptedFile(files.get("a.pdf")!)).toBe(true);
    expect((await encrypted.get("a.pdf"))!.equals(original)).toBe(true);
  });

  it("reads files stored before encryption, and reports missing files", async () => {
    const { files, storage } = memoryStorage();
    files.set("old.jpg", Buffer.from([0xff, 0xd8]));
    const encrypted = encryptedStorage(storage);
    expect((await encrypted.get("old.jpg"))!.equals(Buffer.from([0xff, 0xd8]))).toBe(true);
    expect(await encrypted.get("missing")).toBeNull();
    await encrypted.remove("old.jpg");
    expect(files.has("old.jpg")).toBe(false);
  });

  it("encrypts an old file in place, once", async () => {
    const { files, storage } = memoryStorage();
    files.set("old.pdf", Buffer.from("%PDF old"));
    const encrypted = encryptedStorage(storage);
    expect(await encrypted.encryptInPlace("old.pdf")).toBe(true);
    const stored = files.get("old.pdf")!;
    expect(isEncryptedFile(stored)).toBe(true);
    await encrypted.encryptInPlace("old.pdf");
    expect(files.get("old.pdf")!.equals(stored)).toBe(true);
    expect((await encrypted.get("old.pdf"))!.toString()).toBe("%PDF old");
    expect(await encrypted.encryptInPlace("missing")).toBe(false);
  });
});
