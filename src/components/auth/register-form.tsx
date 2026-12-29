"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "@/actions/auth";
import { emptyFormState } from "@/lib/form-state";
import { CheckboxField, TextField } from "@/components/ui/field";
import { PasswordField } from "@/components/ui/password-field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";

// Opens in a new tab so the half-filled form is kept
function PolicyLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} target="_blank" className="underline underline-offset-4">
      {children}
    </Link>
  );
}

export function RegisterForm() {
  const [state, action] = useActionState(registerAction, emptyFormState);
  return (
    <form action={action} className="flex flex-col gap-4">
      <FormMessage message={state.error} />
      <TextField label="שם מלא" name="name" autoComplete="name" required error={state.fieldErrors?.name} />
      <TextField label="מייל" name="email" type="email" autoComplete="email" dir="ltr" required error={state.fieldErrors?.email} />
      <PasswordField
        label="סיסמה"
        name="password"
        autoComplete="new-password"
        required
        hint="8 תווים לפחות"
        error={state.fieldErrors?.password}
      />
      <CheckboxField
        label={
          <span>
            קראתי ואני מסכים/ה ל<PolicyLink href="/terms">תנאי השימוש</PolicyLink> ול<PolicyLink href="/privacy">מדיניות הפרטיות</PolicyLink>
          </span>
        }
        name="acceptTerms"
        required
        defaultChecked={!!state.values?.acceptTerms}
        error={state.fieldErrors?.acceptTerms}
      />
      <SubmitButton size="lg" arrow pendingLabel="יוצרים חשבון…">
        פתיחת חשבון
      </SubmitButton>
    </form>
  );
}
