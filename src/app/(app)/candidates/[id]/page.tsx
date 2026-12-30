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
import { NoteForm } from "@/components/candidates/note-form";
import { CandidateEngagement } from "@/components/engagements/candidate-engagement";
import { StatusBadge } from "@/components/candidates/status-badge";
import { CandidateIntroductions } from "@/components/introductions/candidate-introductions";
import { ReminderForm } from "@/components/reminders/reminder-form";
import { ReminderList } from "@/components/reminders/reminder-list";
import { BackLink } from "@/components/ui/back-link";
import { LinkButton } from "@/components/ui/button";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { PopoverButton } from "@/components/ui/popover-button";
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
import { ActionForm } from "@/components/ui/action-form";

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
  const photo = photos[0];
  const texts = [
    { title: `על ה${labels.one}`, text: candidate.about },
    { title: "מה מחפשים", text: candidate.lookingFor },
    { title: "פרטי משפחה", text: candidate.parentsInfo },
  ].filter(({ text }) => text);
  const editHref = routes.editCandidate(candidate.id);

  return (
    <article className="flex flex-col gap-7">
      <ScrollToTop />
      <div className="flex flex-col gap-2">
        <BackLink href={routes.candidates(candidate.side)}>כל ה{labels.many}</BackLink>
        <header className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 border-b-2 border-ink pb-5 md:grid-rows-[auto_auto_1fr] md:items-start md:gap-x-6">
          <div className="relative w-20 self-start md:row-span-3 md:w-28">
            <div aria-hidden className="absolute inset-0 translate-x-1.5 translate-y-1.5 bg-lime" />
            {photo ? (
              <a href={routes.file(photo.id)} target="_blank" rel="noreferrer" aria-label="פתיחת התמונה בגודל מלא" className="relative block">
                <CandidateAvatar candidate={candidate} photoId={photo.id} className="border-2 border-ink" />
              </a>
            ) : (
              <CandidateAvatar candidate={candidate} className="border-2 border-ink" />
            )}
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="min-w-0 break-words font-display text-4xl leading-none md:text-5xl">{fullName(candidate)}</h1>
            <StatusBadge status={candidate.status} side={candidate.side} />
            <span className="text-sm text-muted">{labels.one}</span>
          </div>
          <div className="col-span-2 empty:hidden md:col-span-1 md:col-start-2">
            <CandidateDetails candidate={candidate} />
          </div>
          <div className="col-span-2 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap md:col-span-1 md:col-start-2">
            {!engagement && (
              <LinkButton href={routes.match(candidate.id)} arrow className="col-span-2">
                מציאת התאמה
              </LinkButton>
            )}
            <LinkButton href={editHref} variant="secondary">
              עריכת כרטיס
            </LinkButton>
            <CandidateEngagement candidateId={candidate.id} side={candidate.side} engagement={engagement} />
          </div>
        </header>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
        <div className="flex min-w-0 flex-col gap-8">
          <Section title="הצעות">
            <CandidateIntroductions introductions={introductions} />
          </Section>
          {texts.map(({ title, text }) => (
            <Section key={title} title={title}>
              <p className="max-w-prose whitespace-pre-line break-words leading-relaxed">{text}</p>
            </Section>
          ))}
          {texts.length === 0 && (
            <Link href={editHref} className="self-start text-sm underline underline-offset-4 hover:bg-lime">
              להוספת כמה מילים על ה{labels.one}, מה מחפשים ומשפחה ←
            </Link>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-8">
          <Section
            title="תזכורות"
            hasPopover
            actions={
              <PopoverButton size="sm" label="+ תזכורת">
                <ReminderForm candidateId={candidate.id} />
              </PopoverButton>
            }
          >
            {reminders.length > 0 ? <ReminderList reminders={reminders} showSubject={false} /> : <p className="text-sm text-muted">אין תזכורות פתוחות.</p>}
          </Section>
          <Section
            title="הערות פרטיות"
            hasPopover
            actions={
              <PopoverButton size="sm" label="+ הערה">
                <NoteForm candidateId={candidate.id} />
              </PopoverButton>
            }
          >
            <CandidateNotes candidateId={candidate.id} notes={candidate.notes} />
          </Section>
          <Section
            title="תמונות וקבצים"
            actions={
              <LinkButton href={editHref} variant="secondary" size="sm">
                + קובץ
              </LinkButton>
            }
          >
            <div className="flex flex-col gap-3">
              <CandidatePhotos candidateId={candidate.id} photos={photos} />
              <CandidateFiles candidateId={candidate.id} files={otherFiles} />
              {candidate.files.length === 0 && <p className="text-sm text-muted">עוד אין תמונות וקבצים.</p>}
            </div>
          </Section>
          {/* The invite and its sign-in codes go out by mail, so the section waits until mail works */}
          {isSystemMailEnabled() && (
            <Section title="מילוי עצמי">
              <CandidateInvite candidateId={candidate.id} hasEmail={!!candidate.email} invite={invite} />
            </Section>
          )}
        </div>
      </div>

      <ActionForm action={deleteCandidateAction.bind(null, candidate.id)} className="border-t-2 border-line pt-4">
        <ConfirmSubmit
          message={`למחוק את הכרטיס של ${fullName(candidate)}? אי אפשר לבטל את הפעולה.`}
          variant="danger"
          size="sm"
          pendingLabel="מוחק…"
        >
          מחיקת כרטיס
        </ConfirmSubmit>
      </ActionForm>
    </article>
  );
}
