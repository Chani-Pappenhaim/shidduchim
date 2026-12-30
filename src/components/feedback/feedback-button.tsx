"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { sendFeedbackAction } from "@/actions/feedback";
import { SelectField, TextAreaField } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { fieldValue } from "@/lib/form-state";
import { FEEDBACK_KINDS } from "@/lib/validation/feedback";
import { useFormAction } from "@/lib/use-form-action";

// Floating "שדכי לנו רעיון" button that opens a short form for ideas, problems or kind words about the site
export function FeedbackButton() {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [state, action] = useFormAction(sendFeedbackAction);

  useEffect(() => {
    if (state.success) form.current?.reset();
  }, [state]);

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="fixed bottom-14 left-4 z-30 border-2 border-ink bg-lime px-4 py-2 text-sm font-bold shadow-pop transition-transform hover:-translate-y-0.5 print:hidden"
      >
        שדכי לנו רעיון
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="feedback-title"
        onClick={(event) => event.target === dialog.current && dialog.current.close()}
        className="m-auto w-[min(32rem,calc(100%-2rem))] border-2 border-ink bg-paper p-0 text-ink backdrop:bg-ink/40"
      >
        <form ref={form} action={action} className="flex flex-col gap-4 p-6">
          <div className="flex items-start justify-between gap-4">
            <h2 id="feedback-title" className="font-display text-2xl">
              שדכי לנו רעיון
            </h2>
            <button type="button" aria-label="סגירה" onClick={() => dialog.current?.close()} className="px-2 text-xl">
              ✕
            </button>
          </div>
          <p className="text-sm text-muted">רעיון טוב הוא כמו שידוך טוב - רק צריך להכיר אותו. ספרי לנו מה לשפר, מה לא עובד או מה אהבת.</p>
          <input type="hidden" name="page" value={pathname} />
          <SelectField label="סוג" name="kind" defaultValue={fieldValue(state, "kind", "IDEA")} error={state.fieldErrors?.kind}>
            {FEEDBACK_KINDS.map((kind) => (
              <option key={kind.value} value={kind.value}>
                {kind.label}
              </option>
            ))}
          </SelectField>
          <TextAreaField
            label="ההודעה"
            name="message"
            required
            maxLength={2000}
            defaultValue={fieldValue(state, "message")}
            error={state.fieldErrors?.message}
          />
          <FormMessage message={state.error} />
          <FormMessage message={state.success} tone="success" />
          <SubmitButton pendingLabel="שולח…" arrow>
            שליחה
          </SubmitButton>
        </form>
      </dialog>
    </>
  );
}
