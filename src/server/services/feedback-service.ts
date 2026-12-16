import "server-only";
import type { FeedbackInput } from "@/lib/validation/feedback";
import { db } from "@/server/db";

export async function createFeedback(matchmakerId: string, input: FeedbackInput) {
  await db.feedback.create({ data: { matchmakerId, ...input } });
}
