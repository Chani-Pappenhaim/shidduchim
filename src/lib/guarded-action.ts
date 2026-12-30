import { unstable_rethrow } from "next/navigation";
import { formValues, type FormState } from "./form-state";

const OFFLINE = "אין כרגע חיבור לאינטרנט. כדאי לבדוק את החיבור ולנסות שוב.";
const FAILED = "משהו השתבש והפעולה לא הושלמה. כדאי לבדוק את החיבור ולנסות שוב. אם זה חוזר, אפשר לרענן את העמוד.";
const PICK_FILES_AGAIN = "את הקבצים צריך לבחור מחדש.";

const hasFiles = (formData: FormData) => [...formData.values()].some((value) => value instanceof File && value.size > 0);

// Plain explanation for an action that never came back with an answer
function failureMessage(formData: FormData): string {
  const reason = typeof navigator !== "undefined" && navigator.onLine === false ? OFFLINE : FAILED;
  return hasFiles(formData) ? `${reason} ${PICK_FILES_AGAIN}` : reason;
}

type FormAction<S> = (state: S, formData: FormData) => Promise<S>;

// Keeps a form on the page whatever happens to its action: an unexpected failure becomes a message in the form, and
// everything that was typed comes back with any error. Redirects of the action pass through
export function guardAction<S extends FormState>(action: FormAction<S>): FormAction<S> {
  return async (state, formData) => {
    try {
      const result = await action(state, formData);
      const rejected = result.error || result.fieldErrors;
      return rejected && !result.values ? { ...result, values: formValues(formData) } : result;
    } catch (error) {
      unstable_rethrow(error);
      console.error(error);
      return { error: failureMessage(formData), values: formValues(formData) } as S;
    }
  };
}
