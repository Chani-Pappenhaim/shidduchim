import "server-only";
import { brevoMailBody, type OutgoingMail } from "@/lib/brevo";
import { env } from "@/server/env";

export type MailMessage = OutgoingMail;

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";

// Sends mail from the app's own address through Brevo; without an API key the message is printed to the server log
export async function sendSystemMail(message: MailMessage): Promise<void> {
  if (!env.BREVO_API_KEY) {
    console.info(`[mail] to=${message.to} subject=${message.subject}\n${message.text}`);
    return;
  }
  const response = await fetch(BREVO_URL, {
    method: "POST",
    headers: { "api-key": env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify(brevoMailBody(message, env.MAIL_FROM)),
  });
  if (!response.ok) throw new Error(`Brevo refused the message with status ${response.status}: ${await response.text()}`);
}
