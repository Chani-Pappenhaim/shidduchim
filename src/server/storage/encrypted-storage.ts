import { decryptFile, encryptFile, isEncryptedFile } from "@/server/crypto";
import type { FileStorage } from "./types";

export type EncryptedFileStorage = FileStorage & {
  // Encrypts a file stored earlier in the clear; false when the file is missing
  encryptInPlace(key: string): Promise<boolean>;
};

// Wraps any storage so files are encrypted before they leave the server; files stored earlier in the clear still read back
export function encryptedStorage(inner: FileStorage): EncryptedFileStorage {
  return {
    put: (key, data) => inner.put(key, encryptFile(data)),
    get: async (key) => {
      const data = await inner.get(key);
      return data && decryptFile(data);
    },
    remove: (key) => inner.remove(key),
    encryptInPlace: async (key) => {
      const data = await inner.get(key);
      if (!data) return false;
      if (!isEncryptedFile(data)) await inner.put(key, encryptFile(data));
      return true;
    },
  };
}
