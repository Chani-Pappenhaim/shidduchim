import "server-only";
import type { FeedbackInput } from "@/lib/validation/feedback";
import { db } from "@/server/db";

export const FEEDBACK_PAGE_SIZE = 30;

export async function createFeedback(matchmakerId: string, input: FeedbackInput) {
  await db.feedback.create({ data: { matchmakerId, ...input } });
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
