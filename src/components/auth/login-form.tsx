"use client";

import { loginAction } from "@/actions/auth";
import { TextField } from "@/components/ui/field";
import { PasswordField } from "@/components/ui/password-field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { useFormAction } from "@/lib/use-form-action";
import { fieldValue } from "@/lib/form-state";

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useFormAction(loginAction);
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <FormMessage message={state.error} />
      <TextField label="מייל" name="email" type="email" autoComplete="email" dir="ltr" required defaultValue={fieldValue(state, "email")} error={state.fieldErrors?.email} />
      <PasswordField label="סיסמה" name="password" autoComplete="current-password" required error={state.fieldErrors?.password} />
      <SubmitButton size="lg" arrow pendingLabel="נכנסים…">
        כניסה
      </SubmitButton>
    </form>
  );
}
