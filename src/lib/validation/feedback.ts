import { z } from "zod";
import { requiredText } from "./fields";

export const FEEDBACK_KINDS = [
  { value: "IDEA", label: "רעיון לשיפור" },
  { value: "BUG", label: "משהו לא עובד" },
  { value: "PRAISE", label: "מילה טובה" },
  { value: "OTHER", label: "אחר" },
] as const;

export type FeedbackKindValue = (typeof FEEDBACK_KINDS)[number]["value"];

export function feedbackKindLabel(kind: FeedbackKindValue): string {
  return FEEDBACK_KINDS.find((item) => item.value === kind)?.label ?? kind;
}

export const feedbackSchema = z.object({
  kind: z.enum(["IDEA", "BUG", "PRAISE", "OTHER"], "נא לבחור סוג"),
  message: requiredText("את ההודעה", 2000),
  // The page the matchmaker was on, so a reported problem can be found
  page: z
    .string()
    .max(200)
    .regex(/^\/[^\s]*$/)
    .optional()
    .catch(undefined),
});

export type FeedbackInput = z.infer<typeof feedbackSchema>;
