import "server-only";
import { brevoMailBody, type OutgoingMail } from "@/lib/brevo";
import { env } from "@/server/env";

export type MailMessage = OutgoingMail;

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";

// Whether the app can send its own mail; screens that rely on it stay hidden until it can
export function isSystemMailEnabled(): boolean {
  return !!env.BREVO_API_KEY;
}

// Sends mail from the app's own address through Brevo. Without an API key, development prints the message to the log;
// production logs only that it was not sent, since bodies carry sign-in codes and reset links
export async function sendSystemMail(message: MailMessage): Promise<void> {
  if (!env.BREVO_API_KEY) {
    if (process.env.NODE_ENV === "production") console.error(`[mail] not sent, BREVO_API_KEY is missing: subject=${message.subject}`);
    else console.info(`[mail] to=${message.to} subject=${message.subject}\n${message.text}`);
    return;
  }
  const response = await fetch(BREVO_URL, {
    method: "POST",
    headers: { "api-key": env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify(brevoMailBody(message, env.MAIL_FROM)),
  });
  if (!response.ok) throw new Error(`Brevo refused the message with status ${response.status}: ${await response.text()}`);
}
