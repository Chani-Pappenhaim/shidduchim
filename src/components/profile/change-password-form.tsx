"use client";

import { useActionState, useEffect, useRef } from "react";
import { changePasswordAction } from "@/actions/password";
import { FormMessage } from "@/components/ui/form-message";
import { PasswordField } from "@/components/ui/password-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { emptyFormState } from "@/lib/form-state";

export function ChangePasswordForm() {
  const [state, action] = useActionState(changePasswordAction, emptyFormState);
  const form = useRef<HTMLFormElement>(null);
  const errors = state.fieldErrors;

  useEffect(() => {
    if (state.success) form.current?.reset();
  }, [state]);

  return (
    <form ref={form} action={action} className="grid max-w-xl gap-5">
      <FormMessage message={state.error} />
      <FormMessage message={state.success} tone="success" />
      <PasswordField label="סיסמה נוכחית" name="currentPassword" autoComplete="current-password" required error={errors?.currentPassword} />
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
      <SubmitButton pendingLabel="מחליף…" className="justify-self-start">
        החלפת סיסמה
      </SubmitButton>
    </form>
  );
}
