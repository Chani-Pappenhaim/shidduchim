import "server-only";
import { FIELD_PREFIX } from "@/server/crypto";
import { db } from "@/server/db";
import { ENCRYPTED_FIELDS } from "@/server/field-encryption";
import { storage } from "@/server/storage";

const BATCH = 200;
const FILE_BATCH = 50;
const notEncrypted = { not: { startsWith: FIELD_PREFIX } };

// Re-saves candidate details written before encryption; keeps updatedAt so usage numbers are not skewed
async function encryptOldCandidates(): Promise<number> {
  const fields = ENCRYPTED_FIELDS.Candidate;
  const rows = await db.candidate.findMany({
    where: { OR: fields.map((field) => ({ [field]: notEncrypted })) },
    select: { id: true, updatedAt: true, ...Object.fromEntries(fields.map((field) => [field, true])) },
    take: BATCH,
  });
  for (const row of rows) {
    const values = Object.fromEntries(fields.map((field) => [field, (row as Record<string, unknown>)[field]]));
    await db.candidate.update({ where: { id: row.id }, data: { ...values, updatedAt: row.updatedAt } });
  }
  return rows.length;
}

async function encryptOldNotes(): Promise<number> {
  const rows = await db.privateNote.findMany({ where: { body: notEncrypted }, select: { id: true, body: true }, take: BATCH });
  for (const row of rows) await db.privateNote.update({ where: { id: row.id }, data: { body: row.body } });
  return rows.length;
}

async function encryptOldFiles(): Promise<number> {
  const files = await db.candidateFile.findMany({ where: { encrypted: false }, select: { id: true, storageKey: true }, take: FILE_BATCH });
  for (const file of files) {
    await storage.encryptInPlace(file.storageKey);
    await db.candidateFile.update({ where: { id: file.id }, data: { encrypted: true } });
  }
  return files.length;
}

// Encrypts a batch of data saved before encryption existed; the daily job repeats it until nothing is left
export async function encryptOldData() {
  return { candidates: await encryptOldCandidates(), notes: await encryptOldNotes(), files: await encryptOldFiles() };
}
