"use client";

import { useActionState } from "react";
import { deleteAccountAction } from "@/actions/account";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { FormMessage } from "@/components/ui/form-message";
import { PasswordField } from "@/components/ui/password-field";
import { emptyFormState } from "@/lib/form-state";

// Permanently deletes the matchmaker's account after the password and a second confirmation
export function DeleteAccountForm() {
  const [state, action] = useActionState(deleteAccountAction, emptyFormState);

  return (
    <form action={action} className="grid max-w-xl gap-5 border-2 border-danger p-5">
      <p>
        מחיקת החשבון מוחקת לצמיתות את כל המועמדים, ההצעות, הפגישות, התזכורות והקבצים שלך. <strong>אי אפשר לשחזר אותם אחר כך.</strong>
      </p>
      <FormMessage message={state.error} />
      <PasswordField label="הסיסמה שלך, לאישור" name="password" autoComplete="current-password" required error={state.fieldErrors?.password} />
      <ConfirmSubmit
        message="למחוק את החשבון ואת כל המידע שבו? אי אפשר לבטל את זה."
        pendingLabel="מוחק…"
        variant="danger"
        className="justify-self-start"
      >
        מחיקת החשבון
      </ConfirmSubmit>
    </form>
  );
}
