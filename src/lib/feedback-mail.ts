import { renderMail } from "./mail-content";
import { type FeedbackKindValue, feedbackKindLabel } from "./validation/feedback";

export type FeedbackAlert = { kind: FeedbackKindValue; message: string; page?: string; senderName: string };

// Email telling the site admins that a matchmaker sent an idea or a report
export function feedbackAlertMail({ kind, message, page, senderName }: FeedbackAlert, appUrl: string) {
  const label = feedbackKindLabel(kind);
  const body = renderMail(
    kind === "IDEA" ? `${senderName} שידכה לכם רעיון חדש:` : `${senderName} שלחה הודעה חדשה:`,
    [
      { title: label, lines: message.split(/\r?\n/).filter(Boolean).map((text) => ({ text })) },
      ...(page ? [{ title: "נשלח מהעמוד", lines: [{ text: page, href: `${appUrl}${page}` }] }] : []),
    ],
    { text: "לכל ההודעות", href: `${appUrl}/admin/feedback` },
  );
  return { subject: `שדכונס: ${label} מ${senderName}`, ...body };
}
