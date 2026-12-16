// Request body for Brevo's transactional email API (POST /v3/smtp/email)

export type MailAddress = { email: string; name?: string };

export type OutgoingMail = { to: string; subject: string; text: string; html?: string; replyTo?: string };

// Reads "Name <email@example.com>" or a bare address
export function parseAddress(value: string): MailAddress {
  const match = value.match(/^\s*(.*?)\s*<([^<>\s]+)>\s*$/);
  if (!match) return { email: value.trim() };
  return match[1] ? { name: match[1].replace(/^"|"$/g, ""), email: match[2] } : { email: match[2] };
}

export function brevoMailBody(message: OutgoingMail, from: string) {
  return {
    sender: parseAddress(from),
    to: [{ email: message.to }],
    subject: message.subject,
    textContent: message.text,
    ...(message.html ? { htmlContent: message.html } : {}),
    ...(message.replyTo ? { replyTo: parseAddress(message.replyTo) } : {}),
  };
}
