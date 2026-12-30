import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { cancelEngagementAction } from "@/actions/engagements";
import { CoupleStateBadge, MatchSourceBadge } from "@/components/engagements/couple-badges";
import { CouplePair } from "@/components/engagements/couple-pair";
import { EngagementForm } from "@/components/engagements/engagement-form";
import { BackLink } from "@/components/ui/back-link";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { Section } from "@/components/ui/section";
import { Side } from "@/generated/prisma/enums";
import { coupleNames, coupleState, coupleTitle, PARTNER_NAME_LABELS, weddingCalendarUrl, weddingCountdown } from "@/lib/engagements";
import { daysUntil, formatDayYear, formatFullDay, formatHebrewDay } from "@/lib/format";
import { routes } from "@/lib/routes";
import { requireMatchmakerId } from "@/server/auth/session";
import { getEngagement, type EngagementDetails } from "@/server/services/engagement-service";
import { ActionForm } from "@/components/ui/action-form";

type Props = { params: Promise<{ id: string }> };

const loadEngagement = cache(async (id: string) => {
  const engagement = await getEngagement(await requireMatchmakerId(), id);
  if (!engagement) notFound();
  return engagement;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: coupleTitle(await loadEngagement((await params).id)) };
}

// The side of the partner who is outside the database, if any
function outsideSide(engagement: EngagementDetails): Side | null {
  if (!engagement.female) return Side.MALE;
  if (!engagement.male) return Side.FEMALE;
  return null;
}

export default async function EngagementPage({ params }: Props) {
  const engagement = await loadEngagement((await params).id);
  const [maleName, femaleName] = coupleNames(engagement);
  const state = coupleState(engagement.weddingDate);
  const withOutsider = outsideSide(engagement);
  const { weddingDate } = engagement;

  return (
    <article className="flex flex-col gap-8">
      <header className="flex flex-col gap-4 border-b-2 border-ink pb-5">
        <h1 className="sr-only">
          {maleName} ו{femaleName}
        </h1>
        <BackLink href={routes.engagements}>כל המאורסים והנשואים</BackLink>
        <div className="flex flex-wrap items-center gap-3">
          <CoupleStateBadge state={state} />
          <MatchSourceBadge byMatchmaker={engagement.byMatchmaker} madeBy={engagement.madeBy} />
          <span className="text-sm text-muted">התארסו ב-{formatDayYear(engagement.engagedAt)}</span>
        </div>
        <CouplePair male={{ candidate: engagement.male, name: maleName }} female={{ candidate: engagement.female, name: femaleName }} symbol="♥" />
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Section title="פרטים">
          <EngagementForm engagement={engagement} partnerLabel={withOutsider ? PARTNER_NAME_LABELS[withOutsider] : undefined} />
        </Section>
        <aside className="flex flex-col gap-6">
          <Section title="החתונה">
            {weddingDate ? (
              <div className="flex flex-col gap-2 bg-lime p-4">
                <p className="font-display text-3xl leading-none">{formatFullDay(weddingDate)}</p>
                <p>{formatHebrewDay(weddingDate)}</p>
                {engagement.weddingVenue && <p>{engagement.weddingVenue}</p>}
                <p className="font-medium">{state === "married" ? "מזל טוב, הם כבר נשואים" : weddingCountdown(daysUntil(weddingDate))}</p>
                {state === "engaged" && (
                  <a
                    href={weddingCalendarUrl(coupleTitle(engagement), weddingDate, engagement.weddingVenue)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm underline underline-offset-4"
                  >
                    הוספה ליומן ←
                  </a>
                )}
              </div>
            ) : (
              <p className="border-2 border-dashed border-line px-4 py-4 text-center text-muted">עוד אין תאריך. כשיהיה - מכניסים אותו בפרטים.</p>
            )}
          </Section>
          {engagement.introductionId && (
            <Link href={routes.introduction(engagement.introductionId)} className="text-sm underline underline-offset-4 hover:bg-lime">
              ההצעה שממנה זה התחיל ←
            </Link>
          )}
          <ActionForm action={cancelEngagementAction}>
            <input type="hidden" name="engagementId" value={engagement.id} />
            <ConfirmSubmit message="לבטל את האירוסין? המועמדים יחזרו להיות פנויים." variant="danger" size="sm" pendingLabel="מבטל…">
              ביטול אירוסין
            </ConfirmSubmit>
          </ActionForm>
        </aside>
      </div>
    </article>
  );
}
