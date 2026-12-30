import Link from "next/link";
import type { ReactNode } from "react";
import { BlockCard } from "@/components/ui/block-card";
import { coupleNames, coupleState } from "@/lib/engagements";
import { formatDay, formatDayYear } from "@/lib/format";
import { routes } from "@/lib/routes";
import type { EngagementItem } from "@/server/services/engagement-service";
import { CoupleStateBadge, MatchSourceBadge } from "./couple-badges";
import { PartnerAvatar } from "./partner-avatar";

// Grid of couple cards: one in a row on a phone, and as many as fit on wider screens
export function CoupleGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-5 sm:grid-cols-[repeat(auto-fill,minmax(20rem,1fr))]">{children}</div>;
}

// Low card of an engaged or married couple: two small photos beside the names and the dates that matter
export function CoupleCard({ engagement, index = 0 }: { engagement: EngagementItem; index?: number }) {
  const [maleName, femaleName] = coupleNames(engagement);
  const state = coupleState(engagement.weddingDate);
  const outsider = !engagement.male ? maleName : !engagement.female ? femaleName : null;

  return (
    <Link href={routes.engagement(engagement.id)} className="block h-full">
      <BlockCard block={engagement.byMatchmaker ? "bg-lime" : "bg-sky"} index={index}>
        <article className="flex flex-1 items-start gap-3 p-3">
          <div className="flex shrink-0">
            <PartnerAvatar candidate={engagement.male} name={maleName} className="w-14 border-2 border-ink" />
            <PartnerAvatar candidate={engagement.female} name={femaleName} className="-ms-0.5 w-14 border-2 border-ink" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <h2 className="break-words font-display text-2xl leading-none">
              {maleName} ו{femaleName}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              <CoupleStateBadge state={state} />
              <MatchSourceBadge byMatchmaker={engagement.byMatchmaker} madeBy={engagement.madeBy} />
            </div>
            <p className="text-xs text-muted">
              התארסו ב-{formatDayYear(engagement.engagedAt)}
              {engagement.weddingDate && (
                <>
                  {" · "}
                  {state === "married" ? "התחתנו" : "חתונה"} ב-{formatDay(engagement.weddingDate)}
                </>
              )}
              {outsider && ` · ${outsider} לא במאגר שלי`}
            </p>
          </div>
        </article>
      </BlockCard>
    </Link>
  );
}
