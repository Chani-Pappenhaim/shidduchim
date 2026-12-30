"use client";

import { useActionState } from "react";
import { updateProfileAction } from "@/actions/profile";
import { emptyFormState, fieldValue } from "@/lib/form-state";
import { TextAreaField, TextField } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";

type Profile = { name: string; phone: string | null; city: string | null; about: string | null; emailSignature: string | null };

// Without the signature field, a signature saved earlier is left as it is
export function ProfileForm({ profile, showEmailSignature }: { profile: Profile; showEmailSignature: boolean }) {
  const [state, action] = useActionState(updateProfileAction, emptyFormState);
  const errors = state.fieldErrors;
  return (
    <form action={action} className="grid gap-4 md:grid-cols-3">
      <div className="empty:hidden md:col-span-3">
        <FormMessage message={state.error} />
        <FormMessage message={state.success} tone="success" />
      </div>
      <TextField label="שם" name="name" defaultValue={fieldValue(state, "name", profile.name)} required error={errors?.name} />
      <TextField label="טלפון" name="phone" type="tel" dir="ltr" defaultValue={fieldValue(state, "phone", profile.phone)} error={errors?.phone} />
      <TextField label="עיר" name="city" defaultValue={fieldValue(state, "city", profile.city)} error={errors?.city} />
      <TextAreaField label="קצת עליי" name="about" className="md:col-span-3" defaultValue={fieldValue(state, "about", profile.about)} error={errors?.about} />
      {showEmailSignature && (
        <TextAreaField
          label="חתימה למיילים"
          name="emailSignature"
          className="md:col-span-3"
          defaultValue={fieldValue(state, "emailSignature", profile.emailSignature)}
          hint="תתווסף בסוף כל הצעה שנשלחת מהמערכת"
          error={errors?.emailSignature}
        />
      )}
      <div className="md:col-span-3">
        <SubmitButton arrow>שמירה</SubmitButton>
      </div>
    </form>
  );
}
