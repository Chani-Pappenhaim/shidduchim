import Link from "next/link";
import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { routes } from "@/lib/routes";
import { isResetTokenValid } from "@/server/services/password-reset-service";

export const metadata: Metadata = { title: "סיסמה חדשה" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const valid = !!token && (await isResetTokenValid(token));
  return (
    <>
      <h1 className="mb-2 font-display text-7xl">סיסמה חדשה</h1>
      {valid ? (
        <>
          <p className="mb-8 text-muted">בוחרים סיסמה חדשה, ומכאן נכנסים איתה.</p>
          <ResetPasswordForm token={token} />
        </>
      ) : (
        <>
          <p className="mb-8 text-muted">הקישור כבר לא בתוקף: עבר יותר משעה, או שכבר השתמשו בו.</p>
          <Link href={routes.forgotPassword} className="font-medium underline underline-offset-4">
            לבקשת קישור חדש
          </Link>
        </>
      )}
    </>
  );
}
