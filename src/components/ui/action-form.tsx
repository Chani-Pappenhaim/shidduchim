"use client";

import type { ReactNode } from "react";
import { emptyFormState } from "@/lib/form-state";
import { useFormAction } from "@/lib/use-form-action";

type Props = { action: (formData: FormData) => Promise<unknown>; className?: string; children: ReactNode };

// Form of a single button, such as a delete, that says so beside the button when the action fails
export function ActionForm({ action, className, children }: Props) {
  const [state, submit] = useFormAction(async (_, formData) => {
    await action(formData);
    return emptyFormState;
  });
  return (
    <form action={submit} className={className}>
      {children}
      {state.error && (
        <p role="alert" className="mt-1 max-w-56 text-xs text-danger">
          {state.error}
        </p>
      )}
    </form>
  );
}
