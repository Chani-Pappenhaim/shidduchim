"use server";

import { redirect } from "next/navigation";
import { parseForm, type FormState } from "@/lib/form-state";
import { deleteAccountSchema } from "@/lib/validation/matchmaker";
import { clearCookie, SESSION_COOKIE } from "@/server/auth/cookies";
import { requireMatchmakerId } from "@/server/auth/session";
import { consumeAll, RATE_LIMITED_MESSAGE, RATE_RULES } from "@/server/rate-limit";
import { deleteMatchmakerAccount } from "@/server/services/account-service";

export async function deleteAccountAction(_: FormState, formData: FormData): Promise<FormState> {
  const matchmakerId = await requireMatchmakerId();
  const parsed = parseForm(deleteAccountSchema, formData);
  if (!parsed.ok) return parsed.state;
  if (!(await consumeAll([[`account-delete:${matchmakerId}`, RATE_RULES.accountDeletePerMatchmaker]]))) return { error: RATE_LIMITED_MESSAGE };
  if (!(await deleteMatchmakerAccount(matchmakerId, parsed.data.password))) return { fieldErrors: { password: ["הסיסמה לא נכונה"] } };
  await clearCookie(SESSION_COOKIE);
  redirect("/login?deleted=1");
}
