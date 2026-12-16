import { decryptFile, encryptFile } from "@/server/crypto";
import type { FileStorage } from "./types";

// Wraps any storage so files are encrypted before they leave the server; files stored earlier in the clear still read back
export function encryptedStorage(inner: FileStorage): FileStorage {
  return {
    put: (key, data) => inner.put(key, encryptFile(data)),
    get: async (key) => {
      const data = await inner.get(key);
      return data && decryptFile(data);
    },
    remove: (key) => inner.remove(key),
  };
}
