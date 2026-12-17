import Link from "next/link";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";
import { FormMessage } from "@/components/ui/form-message";
import { routes } from "@/lib/routes";
import { isSystemMailEnabled } from "@/server/mail/system-mailer";

export const metadata: Metadata = { title: "כניסה" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; deleted?: string; reset?: string }> }) {
  const { next, deleted, reset } = await searchParams;
  return (
    <>
      <h1 className="mb-2 font-display text-7xl">שלום שוב</h1>
      <p className="mb-8 text-muted">נכנסים ללוח העבודה שלך.</p>
      {deleted && <FormMessage message="החשבון וכל המידע שבו נמחקו. תודה שהיית איתנו." tone="success" />}
      {reset && <FormMessage message="הסיסמה החדשה נשמרה. אפשר להיכנס איתה." tone="success" />}
      <LoginForm next={next} />
      {isSystemMailEnabled() && (
        <p className="mt-4 text-sm">
          <Link href={routes.forgotPassword} className="text-muted underline underline-offset-4 hover:text-ink">
            שכחתי סיסמה
          </Link>
        </p>
      )}
      <p className="mt-6 text-sm text-muted">
        עוד אין לך חשבון?{" "}
        <Link href="/register" className="font-medium text-ink underline underline-offset-4">
          פתיחת חשבון שדכן
        </Link>
      </p>
    </>
  );
}
