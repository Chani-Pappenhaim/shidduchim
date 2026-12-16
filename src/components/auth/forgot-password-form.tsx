"use client";

import { useActionState } from "react";
import { forgotPasswordAction } from "@/actions/password-reset";
import { TextField } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { emptyFormState, fieldValue } from "@/lib/form-state";

export function ForgotPasswordForm() {
  const [state, action] = useActionState(forgotPasswordAction, emptyFormState);
  if (state.success) return <FormMessage message={state.success} tone="success" />;
  return (
    <form action={action} className="flex flex-col gap-4">
      <FormMessage message={state.error} />
      <TextField
        label="מייל"
        name="email"
        type="email"
        autoComplete="email"
        dir="ltr"
        required
        defaultValue={fieldValue(state, "email")}
        error={state.fieldErrors?.email}
      />
      <SubmitButton size="lg" arrow pendingLabel="שולח…">
        שליחת קישור
      </SubmitButton>
    </form>
  );
}
