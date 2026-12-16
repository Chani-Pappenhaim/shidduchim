"use server";

import { parseForm, type FormState } from "@/lib/form-state";
import { changePasswordSchema } from "@/lib/validation/matchmaker";
import { requireMatchmakerId, startSession } from "@/server/auth/session";
import { consumeAll, RATE_LIMITED_MESSAGE, RATE_RULES } from "@/server/rate-limit";
import { changePassword } from "@/server/services/matchmaker-service";

export async function changePasswordAction(_: FormState, formData: FormData): Promise<FormState> {
  const matchmakerId = await requireMatchmakerId();
  const parsed = parseForm(changePasswordSchema, formData);
  if (!parsed.ok) return parsed.state;
  if (!(await consumeAll([[`password:${matchmakerId}`, RATE_RULES.passwordChangePerMatchmaker]]))) return { error: RATE_LIMITED_MESSAGE };
  const changed = await changePassword(matchmakerId, parsed.data.currentPassword, parsed.data.newPassword);
  if (!changed) return { fieldErrors: { currentPassword: ["הסיסמה הנוכחית לא נכונה"] } };
  // Other devices were signed out; this browser continues with a fresh session
  await startSession(matchmakerId);
  return { success: "הסיסמה הוחלפה. שאר המכשירים נותקו מהחשבון" };
}
