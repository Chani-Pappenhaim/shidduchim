import Link from "next/link";
import { cn } from "@/lib/cn";
import { routes } from "@/lib/routes";
import { PartnerAvatar } from "./partner-avatar";

export type PairMember = {
  // Null for a partner who is not in the database
  candidate: { id: string; firstName: string; lastName: string; files: { id: string }[] } | null;
  name: string;
  details?: string;
};

function Member({ member: { candidate, name, details }, block }: { member: PairMember; block: string }) {
  const content = (
    <>
      <span className="relative block w-16 shrink-0 md:w-24">
        <span aria-hidden className={cn("absolute inset-0 translate-x-1.5 translate-y-1.5", block)} />
        <PartnerAvatar candidate={candidate} name={name} className="relative border-2 border-ink" />
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span className="break-words font-display text-3xl leading-none group-hover:underline">{name}</span>
        <span className="text-sm text-muted">{candidate ? details : "לא במאגר שלי"}</span>
      </span>
    </>
  );
  const className = "group flex min-w-0 items-center gap-4";
  return candidate ? (
    <Link href={routes.candidate(candidate.id)} className={className}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}

// Both sides of a couple in one low row, each with a small photo beside the name
export function CouplePair({ male, female, symbol }: { male: PairMember; female: PairMember; symbol: string }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
      <Member member={male} block="bg-teal" />
      <span aria-hidden className="hidden font-display text-4xl text-coral sm:block">
        {symbol}
      </span>
      <Member member={female} block="bg-coral" />
    </div>
  );
}
