"use server";

import { after } from "next/server";
import { parseForm, type FormState } from "@/lib/form-state";
import { feedbackSchema } from "@/lib/validation/feedback";
import { requireMatchmakerId } from "@/server/auth/session";
import { consumeAll, RATE_LIMITED_MESSAGE, RATE_RULES } from "@/server/rate-limit";
import { createFeedback, notifyAdminsOfFeedback } from "@/server/services/feedback-service";

export async function sendFeedbackAction(_: FormState, formData: FormData): Promise<FormState> {
  const matchmakerId = await requireMatchmakerId();
  const parsed = parseForm(feedbackSchema, formData);
  if (!parsed.ok) return parsed.state;
  if (!(await consumeAll([[`feedback:${matchmakerId}`, RATE_RULES.feedbackPerMatchmaker]]))) return { error: RATE_LIMITED_MESSAGE };
  await createFeedback(matchmakerId, parsed.data);
  // Sent after the reply, so a slow or failing mail never holds up the thank-you
  after(() => notifyAdminsOfFeedback(matchmakerId, parsed.data).catch((error) => console.error("[feedback] admin alert failed", error)));
  return { success: "תודה ששידכת לנו רעיון!" };
}
