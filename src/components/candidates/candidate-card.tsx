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

// Grid of candidate cards: two in a row on a phone, and as many small ones as fit on wider screens
export function CandidateGrid({ children }: { children: ReactNode }) {
  return <ul className="grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-[repeat(auto-fill,minmax(11rem,1fr))]">{children}</ul>;
}

// Editorial card with a flat color block offset behind it. Room for every line is kept even when a detail is missing,
// so all cards have the same height
export function CandidateCard({ candidate, index = 0, href = routes.candidate(candidate.id), footer }: Props) {
  const meta = [ageLabel(candidate), candidate.city, candidate.community].filter(Boolean).join(" · ");

  return (
    <BlockCard block={BLOCKS[index % BLOCKS.length]} index={index}>
      <article className="flex flex-1 flex-col">
        <Link href={href} className="flex flex-1 flex-col">
          <div className="relative">
            <CandidateAvatar candidate={candidate} photoId={candidate.files[0]?.id} className="border-b-2 border-ink" />
            <span className="absolute start-2 top-2 flex">
              <StatusBadge status={candidate.status} side={candidate.side} />
            </span>
          </div>
          <div className="flex flex-1 flex-col gap-1.5 p-3">
            <h2 className="truncate font-display text-2xl leading-none">{fullName(candidate)}</h2>
            <p className="line-clamp-2 min-h-[2lh] text-sm text-muted">{meta}</p>
            <p className="line-clamp-1 min-h-[1lh] text-sm">{candidate.occupation}</p>
          </div>
        </Link>
        {footer && <div className="flex min-h-16 flex-col justify-center border-t-2 border-ink p-3">{footer}</div>}
      </article>
    </BlockCard>
  );
}
