"use client";

import { useActionState } from "react";
import { resetPasswordAction } from "@/actions/password-reset";
import { FormMessage } from "@/components/ui/form-message";
import { PasswordField } from "@/components/ui/password-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { emptyFormState } from "@/lib/form-state";

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetPasswordAction, emptyFormState);
  const errors = state.fieldErrors;
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />
      <FormMessage message={state.error} />
      <PasswordField
        label="סיסמה חדשה"
        name="newPassword"
        autoComplete="new-password"
        required
        minLength={8}
        hint="8 תווים לפחות"
        error={errors?.newPassword}
      />
      <PasswordField label="אימות הסיסמה החדשה" name="confirmPassword" autoComplete="new-password" required error={errors?.confirmPassword} />
      <SubmitButton size="lg" arrow pendingLabel="שומר…">
        שמירת הסיסמה
      </SubmitButton>
    </form>
  );
}
