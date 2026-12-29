import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { deleteCandidateAction } from "@/actions/candidates";
import { CandidateAvatar } from "@/components/candidates/candidate-avatar";
import { CandidateDetails } from "@/components/candidates/candidate-details";
import { CandidateFiles } from "@/components/candidates/candidate-files";
import { CandidatePhotos } from "@/components/candidates/candidate-photos";
import { CandidateInvite } from "@/components/candidates/candidate-invite";
import { CandidateNotes } from "@/components/candidates/candidate-notes";
import { CandidateEngagement } from "@/components/engagements/candidate-engagement";
import { StatusBadge } from "@/components/candidates/status-badge";
import { CandidateIntroductions } from "@/components/introductions/candidate-introductions";
import { ReminderForm } from "@/components/reminders/reminder-form";
import { ReminderList } from "@/components/reminders/reminder-list";
import { LinkButton } from "@/components/ui/button";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { ScrollToTop } from "@/components/ui/scroll-to-top";
import { Section } from "@/components/ui/section";
import { fullName, SIDE_LABELS } from "@/lib/candidates";
import { routes } from "@/lib/routes";
import { requireMatchmakerId } from "@/server/auth/session";
import { getCandidate } from "@/server/services/candidate-service";
import { engagementOf } from "@/server/services/engagement-service";
import { introductionsOf } from "@/server/services/introduction-service";
import { isSystemMailEnabled } from "@/server/mail/system-mailer";
import { getInviteStatus } from "@/server/services/portal-service";
import { listOpenReminders } from "@/server/services/reminder-service";

type Props = { params: Promise<{ id: string }> };

// Shared by the metadata and the page within one request
const loadCandidate = cache(async (id: string) => {
  const candidate = await getCandidate(await requireMatchmakerId(), id);
  if (!candidate) notFound();
  return candidate;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: fullName(await loadCandidate((await params).id)) };
}

function TextBlock({ title, text }: { title: string; text: string | null }) {
  if (!text) return null;
  return (
    <div className="reveal">
      <h3 className="mb-2 font-display text-3xl">{title}</h3>
      <p className="whitespace-pre-line leading-relaxed">{text}</p>
    </div>
  );
}

export default async function CandidatePage({ params }: Props) {
  const candidate = await loadCandidate((await params).id);
  const [introductions, reminders, engagement, invite] = await Promise.all([
    introductionsOf(candidate.matchmakerId, candidate.id, candidate.side),
    listOpenReminders(candidate.matchmakerId, { candidateId: candidate.id }),
    engagementOf(candidate.matchmakerId, candidate.id),
    getInviteStatus(candidate.matchmakerId, candidate.id),
  ]);
  const photos = candidate.files.filter((f) => f.kind === "PHOTO");
  const otherFiles = candidate.files.filter((f) => f.kind !== "PHOTO");
  const labels = SIDE_LABELS[candidate.side];

  return (
    <article className="grid gap-8 md:grid-cols-[220px_1fr] lg:gap-10">
      <ScrollToTop />
      <aside className="flex flex-col gap-6">
        <Link href={routes.candidates(candidate.side)} className="text-sm text-muted hover:text-ink">
          → כל ה{labels.many}
        </Link>
        <div className="relative">
          <div aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 bg-lime" />
          <CandidateAvatar candidate={candidate} photoId={photos[0]?.id} className="relative border-2 border-ink" />
        </div>
        <div className="flex flex-col gap-2">
          {!engagement && (
            <LinkButton href={routes.match(candidate.id)} arrow>
              מציאת התאמה
            </LinkButton>
          )}
          <LinkButton href={routes.editCandidate(candidate.id)} variant="secondary" arrow>
            עריכת כרטיס
          </LinkButton>
          <CandidateEngagement candidateId={candidate.id} side={candidate.side} engagement={engagement} />
        </div>
        {photos.length > 0 && (
          <Section title="תמונות">
            <CandidatePhotos candidateId={candidate.id} photos={photos} />
          </Section>
        )}
        <Section title="קבצים">
          <CandidateFiles candidateId={candidate.id} files={otherFiles} />
        </Section>
        {/* The invite and its sign-in codes go out by mail, so the section waits until mail works */}
        {isSystemMailEnabled() && (
          <Section title="מילוי עצמי">
            <CandidateInvite candidateId={candidate.id} hasEmail={!!candidate.email} invite={invite} />
          </Section>
        )}
        <form action={deleteCandidateAction.bind(null, candidate.id)} className="mt-auto">
          <ConfirmSubmit
            message={`למחוק את הכרטיס של ${fullName(candidate)}? אי אפשר לבטל את הפעולה.`}
            variant="danger"
            size="sm"
            pendingLabel="מוחק…"
          >
            מחיקת כרטיס
          </ConfirmSubmit>
        </form>
      </aside>

      <div className="flex min-w-0 flex-col gap-8">
        <header className="border-b-2 border-ink pb-3">
          <div className="mb-2 flex items-center gap-2">
            <StatusBadge status={candidate.status} side={candidate.side} />
            <span className="text-sm text-muted">{labels.one}</span>
          </div>
          <h1 className="font-display text-5xl leading-none md:text-6xl">{fullName(candidate)}</h1>
        </header>

        <CandidateDetails candidate={candidate} />

        <Section title="הצעות">
          <CandidateIntroductions introductions={introductions} />
        </Section>
        <Section title="תזכורות">
          <div className="flex flex-col gap-4">
            {reminders.length > 0 && <ReminderList reminders={reminders} showSubject={false} />}
            <ReminderForm candidateId={candidate.id} />
          </div>
        </Section>
        <TextBlock title={`על ה${labels.one}`} text={candidate.about} />
        <TextBlock title="מה מחפשים" text={candidate.lookingFor} />
        <TextBlock title="פרטי משפחה" text={candidate.parentsInfo} />

        <Section title="הערות פרטיות">
          <CandidateNotes candidateId={candidate.id} notes={candidate.notes} />
        </Section>
      </div>
    </article>
  );
}
