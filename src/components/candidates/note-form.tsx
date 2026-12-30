"use client";

import { useActionState } from "react";
import { addNoteAction } from "@/actions/notes";
import { emptyFormState, fieldValue } from "@/lib/form-state";
import { TextAreaField } from "@/components/ui/field";
import { useCloseOnSuccess } from "@/components/ui/popover-button";
import { SubmitButton } from "@/components/ui/submit-button";

// New private note; made for a popover, which closes once the note is saved
export function NoteForm({ candidateId }: { candidateId: string }) {
  const [state, action] = useActionState(addNoteAction, emptyFormState);
  useCloseOnSuccess(state);
  return (
    <form action={action} className="flex flex-col items-start gap-3">
      <input type="hidden" name="candidateId" value={candidateId} />
      <TextAreaField
        label="הערה חדשה"
        name="body"
        rows={3}
        required
        className="w-full"
        placeholder="רק את/ה רואה את ההערות האלה"
        defaultValue={fieldValue(state, "body")}
        error={state.fieldErrors?.body}
      />
      <SubmitButton size="sm">הוספת הערה</SubmitButton>
    </form>
  );
}
