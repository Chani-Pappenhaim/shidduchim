"use client";

import { addReminderAction } from "@/actions/reminders";
import { TextField } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { useCloseOnSuccess } from "@/components/ui/popover-button";
import { SubmitButton } from "@/components/ui/submit-button";
import { cn } from "@/lib/cn";
import { fieldValue } from "@/lib/form-state";
import { toDateInputValue } from "@/lib/format";
import { useFormAction } from "@/lib/use-form-action";

type Props = { candidateId?: string; introductionId?: string; placeholder?: string };

// Quick reminder form, optionally tied to a candidate or an introduction; also fits inside a popover
export function ReminderForm({ candidateId, introductionId, placeholder = "למשל: לחזור להורים" }: Props) {
  const [state, action] = useFormAction(addReminderAction);
  const inPopover = useCloseOnSuccess(state);

  return (
    <div className="@container">
      <form action={action} className={cn("grid gap-3 @lg:grid-cols-[1fr_auto_auto] @lg:items-end", !inPopover && "bg-mist p-4")}>
        {candidateId && <input type="hidden" name="candidateId" value={candidateId} />}
        {introductionId && <input type="hidden" name="introductionId" value={introductionId} />}
        <TextField
          label="תזכורת חדשה"
          name="title"
          required
          placeholder={placeholder}
          defaultValue={fieldValue(state, "title")}
          error={state.fieldErrors?.title}
        />
        <TextField
          label="מתי"
          name="dueAt"
          type="date"
          required
          defaultValue={fieldValue(state, "dueAt", toDateInputValue(new Date()))}
          error={state.fieldErrors?.dueAt}
        />
        <SubmitButton size="md">הוספה</SubmitButton>
        <div className="empty:hidden @lg:col-span-3">
          <FormMessage message={state.error} />
          {!inPopover && <FormMessage message={state.success} tone="success" />}
        </div>
      </form>
    </div>
  );
}
