import Link from "next/link";
import type { ReactNode } from "react";
import { ageLabel, fullName } from "@/lib/candidates";
import { routes } from "@/lib/routes";
import { BlockCard } from "@/components/ui/block-card";
import type { CandidateSummary } from "@/server/services/candidate-service";
import { CandidateAvatar } from "./candidate-avatar";
import { StatusBadge } from "./status-badge";

const BLOCKS = ["bg-teal", "bg-coral", "bg-sky", "bg-sand"];

type Props = {
  candidate: CandidateSummary;
  index?: number;
  href?: string;
  // Extra content under the details, e.g. the relation to another candidate
  footer?: ReactNode;
};

// Grid of candidate cards: one in a row on a phone, and as many as fit on wider screens
export function CandidateGrid({ children }: { children: ReactNode }) {
  return <ul className="grid gap-5 sm:grid-cols-[repeat(auto-fill,minmax(14rem,1fr))]">{children}</ul>;
}

// Low editorial card with a small photo beside the details and a flat color block offset behind it.
// The photo sets the height, so cards are equal even when a detail is missing
export function CandidateCard({ candidate, index = 0, href = routes.candidate(candidate.id), footer }: Props) {
  const meta = [ageLabel(candidate), candidate.city, candidate.community].filter(Boolean).join(" · ");

  return (
    <BlockCard block={BLOCKS[index % BLOCKS.length]} index={index}>
      <article className="flex flex-1 flex-col">
        <Link href={href} className="flex flex-1">
          <CandidateAvatar candidate={candidate} photoId={candidate.files[0]?.id} className="w-20 shrink-0 border-e-2 border-ink" />
          <div className="flex min-w-0 flex-1 flex-col gap-1 p-2">
            <h2 className="truncate font-display text-xl leading-none">{fullName(candidate)}</h2>
            <p className="line-clamp-2 text-xs text-muted">{meta}</p>
            <div className="mt-auto flex items-center justify-between gap-2">
              <p className="truncate text-xs">{[candidate.occupation, candidate.profession].filter(Boolean).join(" · ")}</p>
              <span className="flex shrink-0">
                <StatusBadge status={candidate.status} side={candidate.side} />
              </span>
            </div>
          </div>
        </Link>
        {footer && <div className="flex min-h-13 flex-col justify-center border-t-2 border-ink p-2">{footer}</div>}
      </article>
    </BlockCard>
  );
}
