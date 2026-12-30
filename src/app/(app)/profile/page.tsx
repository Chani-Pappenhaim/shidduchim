import type { Metadata } from "next";
import { ChangePasswordForm } from "@/components/profile/change-password-form";
import { DeleteAccountForm } from "@/components/profile/delete-account-form";
import { MailConnectionPanel } from "@/components/profile/mail-connection-panel";
import { ProfileForm } from "@/components/profile/profile-form";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { requireMatchmakerId } from "@/server/auth/session";
import { isGoogleConfigured, isProposalMailEnabled } from "@/server/mail/google";
import { getMatchmakerProfile } from "@/server/services/matchmaker-service";

export const metadata: Metadata = { title: "הפרופיל שלי" };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ mail?: string }> }) {
  const { mail } = await searchParams;
  const profile = await getMatchmakerProfile(await requireMatchmakerId());
  return (
    <>
      <PageHeader title="הפרופיל שלי" subtitle={profile.email} />
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="flex flex-col gap-8">
          <Section title="פרטים אישיים">
            <ProfileForm profile={profile} showEmailSignature={isProposalMailEnabled()} />
          </Section>
          {isProposalMailEnabled() && (
            <Section title="שליחת מיילים">
              <MailConnectionPanel connectedEmail={profile.mailConnection?.email ?? null} available={isGoogleConfigured()} result={mail} />
            </Section>
          )}
        </div>
        <div className="flex flex-col gap-8">
          <Section title="סיסמה">
            <ChangePasswordForm />
          </Section>
          <Section title="מחיקת החשבון">
            <DeleteAccountForm />
          </Section>
        </div>
      </div>
    </>
  );
}
