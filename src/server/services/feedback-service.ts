import "server-only";
import { parseAdminEmails } from "@/lib/admin";
import { feedbackAlertMail } from "@/lib/feedback-mail";
import type { FeedbackInput } from "@/lib/validation/feedback";
import { db } from "@/server/db";
import { env } from "@/server/env";
import { isSystemMailEnabled, sendSystemMail } from "@/server/mail/system-mailer";

export const FEEDBACK_PAGE_SIZE = 30;

export async function createFeedback(matchmakerId: string, input: FeedbackInput) {
  await db.feedback.create({ data: { matchmakerId, ...input } });
}

// Emails each site admin about new feedback; replies go straight to the matchmaker who sent it
export async function notifyAdminsOfFeedback(matchmakerId: string, input: FeedbackInput): Promise<number> {
  const admins = [...parseAdminEmails(env.ADMIN_EMAILS)];
  if (!admins.length || !isSystemMailEnabled()) return 0;
  const sender = await db.matchmaker.findUniqueOrThrow({ where: { id: matchmakerId }, select: { name: true, email: true } });
  const mail = feedbackAlertMail({ ...input, senderName: sender.name }, env.APP_URL);
  await Promise.all(admins.map((to) => sendSystemMail({ to, replyTo: sender.email, ...mail })));
  return admins.length;
}

// All matchmakers' feedback, newest first, for the site admins
export async function listAllFeedback(page: number) {
  const [items, total] = await Promise.all([
    db.feedback.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * FEEDBACK_PAGE_SIZE,
      take: FEEDBACK_PAGE_SIZE,
      select: {
        id: true,
        kind: true,
        message: true,
        page: true,
        createdAt: true,
        matchmaker: { select: { name: true, email: true } },
      },
    }),
    db.feedback.count(),
  ]);
  return { items, total, pageCount: Math.max(1, Math.ceil(total / FEEDBACK_PAGE_SIZE)) };
}
