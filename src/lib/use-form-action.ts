"use client";

import { useActionState } from "react";
import { emptyFormState, type FormState } from "./form-state";
import { guardAction } from "./guarded-action";

// State and submit function of a form, which stays on the page with a message when saving fails
export function useFormAction(action: (state: FormState, formData: FormData) => Promise<FormState>) {
  return useActionState(guardAction(action), emptyFormState);
}
