import { renderMail } from "./mail-content";

// Rules and email for resetting a forgotten password

export const RESET_TTL_MINUTES = 60;

export const RESET_REQUESTED_MESSAGE = "אם קיים חשבון עם המייל הזה, שלחנו אליו קישור לבחירת סיסמה חדשה. כדאי לבדוק גם בתיקיית הספאם.";

export function resetExpiry(now: Date): Date {
  return new Date(now.getTime() + RESET_TTL_MINUTES * 60_000);
}

export function resetMail(name: string, url: string) {
  const body = renderMail(`שלום ${name},`, [{ title: "ביקשת לבחור סיסמה חדשה לשדכונס", lines: [{ text: "לבחירת סיסמה חדשה", href: url }] }], {
    text: `הקישור בתוקף ${RESET_TTL_MINUTES} דקות ואפשר להשתמש בו פעם אחת. אם לא ביקשת, אפשר להתעלם מההודעה - הסיסמה לא תשתנה.`,
  });
  return { subject: "בחירת סיסמה חדשה לשדכונס", ...body };
}
