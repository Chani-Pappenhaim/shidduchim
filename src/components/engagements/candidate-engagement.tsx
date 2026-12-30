import Link from "next/link";
import { LinkButton } from "@/components/ui/button";
import { Side } from "@/generated/prisma/enums";
import { COUPLE_STATE_LABELS, coupleNames, coupleState } from "@/lib/engagements";
import { formatDayYear } from "@/lib/format";
import { routes } from "@/lib/routes";
import type { EngagementItem } from "@/server/services/engagement-service";

type Props = { candidateId: string; side: Side; engagement: EngagementItem | null };

// On a candidate's page: who they are engaged or married to, or a way to mark the engagement
export function CandidateEngagement({ candidateId, side, engagement }: Props) {
  if (!engagement) {
    return (
      <LinkButton href={routes.newEngagement(candidateId)} variant="secondary">
        סימון אירוסין
      </LinkButton>
    );
  }
  const [maleName, femaleName] = coupleNames(engagement);
  const partner = side === Side.MALE ? femaleName : maleName;
  return (
    <Link
      href={routes.engagement(engagement.id)}
      className="group col-span-2 inline-flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 border-2 border-ink bg-lime px-4 py-1.5 hover:shadow-pop"
    >
      <span className="font-display text-2xl leading-none group-hover:underline">
        {COUPLE_STATE_LABELS[coupleState(engagement.weddingDate)]} · עם {partner}
      </span>
      <span className="text-sm">
        {engagement.weddingDate ? `חתונה ב-${formatDayYear(engagement.weddingDate)}` : `התארסו ב-${formatDayYear(engagement.engagedAt)}`}
      </span>
    </Link>
  );
}
