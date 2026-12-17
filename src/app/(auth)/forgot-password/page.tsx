import Link from "next/link";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { CONTACT_EMAIL } from "@/lib/contact";
import { isSystemMailEnabled } from "@/server/mail/system-mailer";

export const metadata: Metadata = { title: "שכחתי סיסמה" };

export default async function ForgotPasswordPage() {
  // Decided per request, so the page opens as soon as mail is configured
  await connection();
  return (
    <>
      <h1 className="mb-2 font-display text-7xl">שכחתי סיסמה</h1>
      {isSystemMailEnabled() ? (
        <>
          <p className="mb-8 text-muted">נשלח אליך קישור לבחירת סיסמה חדשה.</p>
          <ForgotPasswordForm />
        </>
      ) : (
        <p className="mb-8 text-muted">
          איפוס סיסמה דרך האתר יהיה זמין בקרוב. בינתיים כתבי לנו ונעזור:{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} dir="ltr" className="font-medium text-ink underline underline-offset-4">
            {CONTACT_EMAIL}
          </a>
        </p>
      )}
      <p className="mt-6 text-sm text-muted">
        נזכרת?{" "}
        <Link href="/login" className="font-medium text-ink underline underline-offset-4">
          חזרה לכניסה
        </Link>
      </p>
    </>
  );
}
