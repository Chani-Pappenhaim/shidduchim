"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { parseForm, type FormState } from "@/lib/form-state";
import { RESET_REQUESTED_MESSAGE } from "@/lib/password-reset";
import { forgotPasswordSchema, resetPasswordSchema } from "@/lib/validation/matchmaker";
import { consumeAll, RATE_LIMITED_MESSAGE, RATE_RULES } from "@/server/rate-limit";
import { clientIp } from "@/server/request-ip";
import { requestPasswordReset, resetPassword } from "@/server/services/password-reset-service";

export async function forgotPasswordAction(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseForm(forgotPasswordSchema, formData);
  if (!parsed.ok) return parsed.state;
  const allowed = await consumeAll([
    [`forgot:email:${parsed.data.email}`, RATE_RULES.forgotPasswordPerEmail],
    [`forgot:ip:${await clientIp()}`, RATE_RULES.forgotPasswordPerIp],
  ]);
  if (!allowed) return { error: RATE_LIMITED_MESSAGE };
  // Looked up and mailed after the response, so its timing does not reveal whether the email has an account
  after(() => requestPasswordReset(parsed.data.email));
  return { success: RESET_REQUESTED_MESSAGE };
}

export async function resetPasswordAction(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseForm(resetPasswordSchema, formData);
  if (!parsed.ok) return parsed.state;
  if (!(await consumeAll([[`reset:ip:${await clientIp()}`, RATE_RULES.resetPasswordPerIp]]))) return { error: RATE_LIMITED_MESSAGE };
  if (!(await resetPassword(parsed.data.token, parsed.data.newPassword))) {
    return { error: "הקישור כבר לא בתוקף. אפשר לבקש קישור חדש ממסך שכחתי סיסמה" };
  }
  redirect("/login?reset=1");
}
