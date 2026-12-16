import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { env } from "@/server/env";
import { type EncryptedFileStorage, encryptedStorage } from "./encrypted-storage";
import { KvFileStorage } from "./kv-storage";
import { S3FileStorage } from "./s3-storage";
import type { FileStorage } from "./types";

// An S3-compatible bucket when one is configured, otherwise the Cloudflare KV namespace
function createStorage(): FileStorage {
  if (!(env.S3_ENDPOINT && env.S3_BUCKET && env.S3_ACCESS_KEY_ID && env.S3_SECRET_ACCESS_KEY)) {
    return new KvFileStorage(() => getCloudflareContext().env.FILES);
  }
  return new S3FileStorage({
    endpoint: env.S3_ENDPOINT,
    bucket: env.S3_BUCKET,
    // Backblaze endpoints name their region: https://s3.<region>.backblazeb2.com
    region: env.S3_REGION ?? new URL(env.S3_ENDPOINT).hostname.match(/^s3\.([^.]+)\./)?.[1] ?? "auto",
    accessKeyId: env.S3_ACCESS_KEY_ID,
    secretAccessKey: env.S3_SECRET_ACCESS_KEY,
  });
}

let instance: EncryptedFileStorage | undefined;
// Every file is encrypted with the server key before it reaches the provider
const current = () => (instance ??= encryptedStorage(createStorage()));

// Chosen on first use, so the build never needs the runtime secrets
export const storage: EncryptedFileStorage = {
  put: (key, data) => current().put(key, data),
  get: (key) => current().get(key),
  remove: (key) => current().remove(key),
  encryptInPlace: (key) => current().encryptInPlace(key),
};
