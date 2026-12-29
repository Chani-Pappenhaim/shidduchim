import "server-only";
import { randomUUID } from "node:crypto";
import path from "node:path";
import type { FileKind } from "@/generated/prisma/enums";
import { FILE_RULES, MAX_PHOTOS } from "@/lib/files";
import { db } from "@/server/db";
import { storage } from "@/server/storage";
import { assertCandidateOwner } from "./ownership";

export class InvalidFileError extends Error {}

const TOO_MANY_PHOTOS = `אפשר לשמור עד ${MAX_PHOTOS} תמונות לכרטיס`;

export function validateFile(kind: FileKind, file: File) {
  const rules = FILE_RULES[kind];
  if (file.size === 0) throw new InvalidFileError("לא נבחר קובץ");
  if (!rules.mimeTypes.includes(file.type)) throw new InvalidFileError(`סוג הקובץ לא נתמך עבור ${rules.label}`);
  if (file.size > rules.maxBytes) throw new InvalidFileError(`${rules.label} גדול מדי`);
}

// Saves a candidate file. Photos are added, and the first one becomes the main photo; a resume replaces the previous one
export async function uploadCandidateFile(matchmakerId: string, candidateId: string, kind: FileKind, file: File) {
  await assertCandidateOwner(matchmakerId, candidateId);
  validateFile(kind, file);
  const existing = await db.candidateFile.findMany({ where: { candidateId, kind }, select: { id: true, storageKey: true, isPrimary: true } });
  const isPhoto = kind === "PHOTO";
  if (isPhoto && existing.length >= MAX_PHOTOS) throw new InvalidFileError(TOO_MANY_PHOTOS);

  const storageKey = `candidates/${candidateId}/${kind.toLowerCase()}-${randomUUID()}${path.extname(file.name).toLowerCase()}`;
  await storage.put(storageKey, Buffer.from(await file.arrayBuffer()));
  const isPrimary = isPhoto && !existing.some((photo) => photo.isPrimary);
  const data = { storageKey, originalName: file.name, mimeType: file.type, sizeBytes: file.size, encrypted: true, isPrimary };
  await db.candidateFile.create({ data: { candidateId, kind, ...data } });
  if (isPhoto) return;
  await db.candidateFile.deleteMany({ where: { id: { in: existing.map((previous) => previous.id) } } });
  await removeStoredFiles(existing.map((previous) => previous.storageKey));
}

// Refuses more photos than a candidate may have, before anything of the form is saved
export async function assertPhotoRoom(matchmakerId: string, candidateId: string | null, added: number) {
  const saved = candidateId ? await db.candidateFile.count({ where: { candidateId, kind: "PHOTO", candidate: { matchmakerId } } }) : 0;
  if (added > 0 && saved + added > MAX_PHOTOS) throw new InvalidFileError(TOO_MANY_PHOTOS);
}

// The new main photo is marked before the others are cleared, so the candidate always has one
export async function setPrimaryPhoto(matchmakerId: string, fileId: string) {
  const photo = await db.candidateFile.findFirst({ where: { id: fileId, kind: "PHOTO", candidate: { matchmakerId } }, select: { id: true, candidateId: true } });
  if (!photo) return;
  await db.candidateFile.update({ where: { id: photo.id }, data: { isPrimary: true } });
  await db.candidateFile.updateMany({ where: { candidateId: photo.candidateId, kind: "PHOTO", id: { not: photo.id } }, data: { isPrimary: false } });
}

// Deleting the main photo makes the oldest remaining one the main
export async function deleteCandidateFile(matchmakerId: string, fileId: string) {
  const file = await db.candidateFile.findFirst({ where: { id: fileId, candidate: { matchmakerId } } });
  if (!file) return null;
  await db.candidateFile.delete({ where: { id: file.id } });
  if (file.isPrimary) {
    const next = await db.candidateFile.findFirst({ where: { candidateId: file.candidateId, kind: "PHOTO" }, orderBy: { createdAt: "asc" }, select: { id: true } });
    if (next) await db.candidateFile.update({ where: { id: next.id }, data: { isPrimary: true } });
  }
  await storage.remove(file.storageKey);
  return file;
}

// Loads a stored file only when it belongs to one of the matchmaker's candidates
export async function readCandidateFile(matchmakerId: string, fileId: string) {
  const file = await db.candidateFile.findFirst({ where: { id: fileId, candidate: { matchmakerId } } });
  if (!file) return null;
  const data = await storage.get(file.storageKey);
  return data && { file, data };
}

export async function removeStoredFiles(keys: string[]) {
  await Promise.all(keys.map((key) => storage.remove(key)));
}
