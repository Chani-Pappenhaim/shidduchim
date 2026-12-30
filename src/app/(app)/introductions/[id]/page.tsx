import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { deleteIntroductionAction } from "@/actions/introductions";
import { CouplePair } from "@/components/engagements/couple-pair";
import { IntroductionDetailsForm } from "@/components/introductions/introduction-details-form";
import { IntroductionStatusBadge } from "@/components/introductions/introduction-status-badge";
import { IntroductionTimeline } from "@/components/introductions/introduction-timeline";
import { MeetingForm } from "@/components/introductions/meeting-form";
import { Meetings } from "@/components/introductions/meetings";
import { StatusControl } from "@/components/introductions/status-control";
import { ReminderForm } from "@/components/reminders/reminder-form";
import { ReminderList } from "@/components/reminders/reminder-list";
import { BackLink } from "@/components/ui/back-link";
import { LinkButton } from "@/components/ui/button";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { PopoverButton } from "@/components/ui/popover-button";
import { Section } from "@/components/ui/section";
import { ageLabel, fullName } from "@/lib/candidates";
import { formatDate } from "@/lib/format";
import { routes } from "@/lib/routes";
import { requireMatchmakerId } from "@/server/auth/session";
import { isProposalMailEnabled } from "@/server/mail/google";
import { getIntroduction, type IntroductionDetails } from "@/server/services/introduction-service";
import { listOpenReminders } from "@/server/services/reminder-service";
import { ActionForm } from "@/components/ui/action-form";

type Props = { params: Promise<{ id: string }> };

const loadIntroduction = cache(async (id: string) => {
  const introduction = await getIntroduction(await requireMatchmakerId(), id);
  if (!introduction) notFound();
  return introduction;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { male, female } = await loadIntroduction((await params).id);
  return { title: `${male.firstName} ו${female.firstName}` };
}

const pairMember = (candidate: IntroductionDetails["male"]) => ({
  candidate,
  name: fullName(candidate),
  details: [ageLabel(candidate), candidate.city, candidate.community].filter(Boolean).join(" · "),
});

export default async function IntroductionPage({ params }: Props) {
  const introduction = await loadIntroduction((await params).id);
  const reminders = await listOpenReminders(await requireMatchmakerId(), { introductionId: introduction.id });

  return (
    <article className="flex flex-col gap-8">
      <header className="flex flex-col gap-4 border-b-2 border-ink pb-5">
        <h1 className="sr-only">
          הצעה: {fullName(introduction.male)} ו{fullName(introduction.female)}
        </h1>
        <BackLink href={routes.introductions}>כל השידוכים</BackLink>
        <div className="flex flex-wrap items-center gap-3">
          <IntroductionStatusBadge status={introduction.status} />
          <span className="text-sm text-muted">
            הוצע ב-{formatDate(introduction.createdAt)}
            {introduction.proposedBy && ` · הציע/ה: ${introduction.proposedBy}`}
          </span>
        </div>
        <CouplePair male={pairMember(introduction.male)} female={pairMember(introduction.female)} symbol="+" />
        <StatusControl introductionId={introduction.id} status={introduction.status} />
        <div className="flex flex-wrap gap-2">
          {introduction.engagement && (
            <LinkButton href={routes.engagement(introduction.engagement.id)} variant="secondary" size="sm" arrow>
              {introduction.engagement.weddingDate ? "לפרטי החתונה" : "להוספת תאריך חתונה"}
            </LinkButton>
          )}
          {isProposalMailEnabled() && (
            <>
              <LinkButton href={routes.proposalEmail(introduction.id, "male")} variant="secondary" size="sm">
                ✉ מייל ל{introduction.male.firstName}
              </LinkButton>
              <LinkButton href={routes.proposalEmail(introduction.id, "female")} variant="secondary" size="sm">
                ✉ מייל ל{introduction.female.firstName}
              </LinkButton>
            </>
          )}
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-8">
          <Section
            title="פגישות"
            hasPopover
            actions={
              <PopoverButton size="sm" label="+ פגישה">
                <MeetingForm introductionId={introduction.id} />
              </PopoverButton>
            }
          >
            <Meetings introductionId={introduction.id} meetings={introduction.meetings} />
          </Section>
          <Section title="פרטי ההצעה">
            <IntroductionDetailsForm introductionId={introduction.id} proposedBy={introduction.proposedBy} note={introduction.note} />
          </Section>
        </div>
        <aside className="flex flex-col gap-6">
          <Section
            title="תזכורות"
            hasPopover
            actions={
              <PopoverButton size="sm" label="+ תזכורת">
                <ReminderForm introductionId={introduction.id} placeholder="למשל: לשאול איך הייתה הפגישה" />
              </PopoverButton>
            }
          >
            {reminders.length > 0 ? <ReminderList reminders={reminders} showSubject={false} /> : <p className="text-sm text-muted">אין תזכורות פתוחות.</p>}
          </Section>
          <Section title="מה היה עד עכשיו">
            <IntroductionTimeline events={introduction.events} />
          </Section>
          <ActionForm action={deleteIntroductionAction}>
            <input type="hidden" name="introductionId" value={introduction.id} />
            <ConfirmSubmit message="למחוק את ההצעה וכל הפגישות שלה?" variant="danger" size="sm" pendingLabel="מוחק…">
              מחיקת ההצעה
            </ConfirmSubmit>
          </ActionForm>
        </aside>
      </div>
    </article>
  );
}
