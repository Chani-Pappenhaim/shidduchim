"use client";

import { useActionState } from "react";
import { addMeetingAction } from "@/actions/introductions";
import { emptyFormState, fieldValue } from "@/lib/form-state";
import { toDateInputValue } from "@/lib/format";
import { TextAreaField, TextField } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { useCloseOnSuccess } from "@/components/ui/popover-button";
import { SubmitButton } from "@/components/ui/submit-button";

// Logs a meeting of the couple; made for a popover, which closes once the meeting is saved
export function MeetingForm({ introductionId }: { introductionId: string }) {
  const [state, action] = useActionState(addMeetingAction, emptyFormState);
  useCloseOnSuccess(state);
  return (
    <form action={action} className="grid gap-4 md:grid-cols-2">
      <input type="hidden" name="introductionId" value={introductionId} />
      <TextField
        label="תאריך הפגישה"
        name="date"
        type="date"
        required
        defaultValue={fieldValue(state, "date", toDateInputValue(new Date()))}
        error={state.fieldErrors?.date}
      />
      <TextField label="מקום" name="location" defaultValue={fieldValue(state, "location")} error={state.fieldErrors?.location} />
      <TextAreaField
        label="איך היה"
        name="summary"
        rows={2}
        className="md:col-span-2"
        defaultValue={fieldValue(state, "summary")}
        error={state.fieldErrors?.summary}
      />
      <FormMessage message={state.error} />
      <div className="md:col-span-2">
        <SubmitButton size="sm">רישום פגישה</SubmitButton>
      </div>
    </form>
  );
}
