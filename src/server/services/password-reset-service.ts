import "server-only";
import { resetExpiry, resetMail } from "@/lib/password-reset";
import { routes } from "@/lib/routes";
import { hashPassword } from "@/server/auth/password";
import { randomToken, sha256 } from "@/server/crypto";
import { db } from "@/server/db";
import { env } from "@/server/env";
import { sendSystemMail } from "@/server/mail/system-mailer";

// Mails a one-time link when the email belongs to a matchmaker; says nothing either way, so emails cannot be probed
export async function requestPasswordReset(email: string, now = new Date()): Promise<void> {
  const matchmaker = await db.matchmaker.findUnique({ where: { email }, select: { id: true, name: true } });
  if (!matchmaker) return;
  const token = randomToken();
  await db.passwordReset.create({ data: { matchmakerId: matchmaker.id, tokenHash: sha256(token), expiresAt: resetExpiry(now) } });
  await sendSystemMail({ to: email, ...resetMail(matchmaker.name, `${env.APP_URL}${routes.resetPassword(token)}`) });
}

export async function isResetTokenValid(token: string, now = new Date()): Promise<boolean> {
  const reset = await db.passwordReset.findFirst({ where: { tokenHash: sha256(token), usedAt: null, expiresAt: { gt: now } }, select: { id: true } });
  return !!reset;
}

// Sets the new password once per link, invalidates the matchmaker's other links and signs out every device
export async function resetPassword(token: string, newPassword: string, now = new Date()): Promise<boolean> {
  const reset = await db.passwordReset.findFirst({
    where: { tokenHash: sha256(token), usedAt: null, expiresAt: { gt: now } },
    select: { id: true, matchmakerId: true },
  });
  if (!reset) return false;
  // Claiming the link first means two submissions of the same link cannot both succeed
  const { count } = await db.passwordReset.updateMany({ where: { id: reset.id, usedAt: null }, data: { usedAt: now } });
  if (count === 0) return false;
  await db.matchmaker.update({
    where: { id: reset.matchmakerId },
    data: { passwordHash: await hashPassword(newPassword), sessionVersion: { increment: 1 } },
  });
  await db.passwordReset.updateMany({ where: { matchmakerId: reset.matchmakerId, usedAt: null }, data: { usedAt: now } });
  return true;
}

// Drops links that can no longer be used
export async function pruneExpiredPasswordResets(now = new Date()): Promise<number> {
  const { count } = await db.passwordReset.deleteMany({ where: { expiresAt: { lt: now } } });
  return count;
}
