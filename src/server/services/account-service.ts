import "server-only";
import { verifyPassword } from "@/server/auth/password";
import { db } from "@/server/db";
import { removeStoredFiles } from "./candidate-file-service";

// Deletes the matchmaker with all their candidates, matches, reminders and stored files once the password matches
export async function deleteMatchmakerAccount(id: string, password: string): Promise<boolean> {
  const { passwordHash } = await db.matchmaker.findUniqueOrThrow({ where: { id }, select: { passwordHash: true } });
  if (!(await verifyPassword(password, passwordHash))) return false;
  const files = await db.candidateFile.findMany({ where: { candidate: { matchmakerId: id } }, select: { storageKey: true } });
  await db.matchmaker.delete({ where: { id } });
  await removeStoredFiles(files.map((file) => file.storageKey));
  return true;
}
