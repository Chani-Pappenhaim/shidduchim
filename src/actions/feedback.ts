"use server";

import { parseForm, type FormState } from "@/lib/form-state";
import { feedbackSchema } from "@/lib/validation/feedback";
import { requireMatchmakerId } from "@/server/auth/session";
import { consumeAll, RATE_LIMITED_MESSAGE, RATE_RULES } from "@/server/rate-limit";
import { createFeedback } from "@/server/services/feedback-service";

export async function sendFeedbackAction(_: FormState, formData: FormData): Promise<FormState> {
  const matchmakerId = await requireMatchmakerId();
  const parsed = parseForm(feedbackSchema, formData);
  if (!parsed.ok) return parsed.state;
  if (!(await consumeAll([[`feedback:${matchmakerId}`, RATE_RULES.feedbackPerMatchmaker]]))) return { error: RATE_LIMITED_MESSAGE };
  await createFeedback(matchmakerId, parsed.data);
  return { success: "תודה ששידכת לנו רעיון! ההודעה הגיעה אלינו, ונטפל בה כמו בשידוך טוב - בתשומת לב ובסבלנות." };
}
