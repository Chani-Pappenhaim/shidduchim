import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes, randomInt } from "node:crypto";
import { env } from "./env";

const ALGORITHM = "aes-256-gcm";
const key = () => Buffer.from(env.ENCRYPTION_KEY, "hex");

// Encrypts a secret for storage at rest
export function encrypt(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGORITHM, key(), iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map((b) => b.toString("base64url")).join(".");
}

export function decrypt(payload: string): string {
  const [iv, tag, data] = payload.split(".").map((p) => Buffer.from(p, "base64url"));
  const decipher = createDecipheriv(ALGORITHM, key(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}

// Marks a stored value as ciphertext, so values written before encryption still read as plain text
export const FIELD_PREFIX = "enc1:";

export function isEncryptedField(value: string): boolean {
  return value.startsWith(FIELD_PREFIX);
}

// Encrypts a text field for the database; already-encrypted values are left as they are
export function encryptField(plain: string): string {
  return isEncryptedField(plain) ? plain : FIELD_PREFIX + encrypt(plain);
}

export function decryptField(value: string): string {
  return isEncryptedField(value) ? decrypt(value.slice(FIELD_PREFIX.length)) : value;
}

// Header that marks an encrypted file; files stored before encryption lack it and are returned unchanged
const FILE_MAGIC = Buffer.from("SDKNSENC1");
const IV_BYTES = 12;
const TAG_BYTES = 16;

export function isEncryptedFile(data: Buffer): boolean {
  return data.subarray(0, FILE_MAGIC.length).equals(FILE_MAGIC);
}

export function encryptFile(data: Buffer): Buffer {
  if (isEncryptedFile(data)) return data;
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(ALGORITHM, key(), iv);
  const body = Buffer.concat([cipher.update(data), cipher.final()]);
  return Buffer.concat([FILE_MAGIC, iv, cipher.getAuthTag(), body]);
}

export function decryptFile(data: Buffer): Buffer {
  if (!isEncryptedFile(data)) return data;
  const iv = data.subarray(FILE_MAGIC.length, FILE_MAGIC.length + IV_BYTES);
  const tag = data.subarray(FILE_MAGIC.length + IV_BYTES, FILE_MAGIC.length + IV_BYTES + TAG_BYTES);
  const decipher = createDecipheriv(ALGORITHM, key(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data.subarray(FILE_MAGIC.length + IV_BYTES + TAG_BYTES)), decipher.final()]);
}

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function randomToken(): string {
  return randomBytes(32).toString("base64url");
}

export function randomDigits(length: number): string {
  return Array.from({ length }, () => randomInt(10)).join("");
}
