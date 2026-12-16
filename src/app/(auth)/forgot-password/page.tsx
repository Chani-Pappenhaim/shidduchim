import Link from "next/link";
import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = { title: "שכחתי סיסמה" };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="mb-2 font-display text-7xl">שכחתי סיסמה</h1>
      <p className="mb-8 text-muted">נשלח אליך קישור לבחירת סיסמה חדשה.</p>
      <ForgotPasswordForm />
      <p className="mt-6 text-sm text-muted">
        נזכרת?{" "}
        <Link href="/login" className="font-medium text-ink underline underline-offset-4">
          חזרה לכניסה
        </Link>
      </p>
    </>
  );
}
