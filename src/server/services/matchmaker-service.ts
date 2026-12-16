import "server-only";
import { db } from "@/server/db";
import { hashPassword, verifyPassword } from "@/server/auth/password";
import type { ProfileInput, RegisterInput } from "@/lib/validation/matchmaker";

export class EmailTakenError extends Error {}

export async function registerMatchmaker(input: RegisterInput) {
  const existing = await db.matchmaker.findUnique({ where: { email: input.email }, select: { id: true } });
  if (existing) throw new EmailTakenError();
  return db.matchmaker.create({
    data: { name: input.name, email: input.email, passwordHash: await hashPassword(input.password) },
    select: { id: true },
  });
}

// Returns the matchmaker id when the credentials match, otherwise null
export async function authenticateMatchmaker(email: string, password: string): Promise<string | null> {
  const matchmaker = await db.matchmaker.findUnique({ where: { email }, select: { id: true, passwordHash: true } });
  const valid = await verifyPassword(password, matchmaker?.passwordHash);
  return valid && matchmaker ? matchmaker.id : null;
}

// Replaces the password after checking the current one, and signs out every other device
export async function changePassword(id: string, currentPassword: string, newPassword: string): Promise<boolean> {
  const { passwordHash } = await db.matchmaker.findUniqueOrThrow({ where: { id }, select: { passwordHash: true } });
  if (!(await verifyPassword(currentPassword, passwordHash))) return false;
  await db.matchmaker.update({
    where: { id },
    data: { passwordHash: await hashPassword(newPassword), sessionVersion: { increment: 1 } },
  });
  return true;
}

export async function getSessionVersion(id: string): Promise<number | null> {
  const matchmaker = await db.matchmaker.findUnique({ where: { id }, select: { sessionVersion: true } });
  return matchmaker?.sessionVersion ?? null;
}

export async function revokeSessions(id: string) {
  await db.matchmaker.update({ where: { id }, data: { sessionVersion: { increment: 1 } } });
}

export function getMatchmakerProfile(id: string) {
  return db.matchmaker.findUniqueOrThrow({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      city: true,
      about: true,
      emailSignature: true,
      mailConnection: { select: { email: true, provider: true } },
    },
  });
}

export function updateMatchmakerProfile(id: string, input: ProfileInput) {
  return db.matchmaker.update({ where: { id }, data: input, select: { id: true } });
}

export function listMatchmakerContacts(ids: string[]) {
  return db.matchmaker.findMany({ where: { id: { in: ids } }, select: { id: true, name: true, email: true } });
}
