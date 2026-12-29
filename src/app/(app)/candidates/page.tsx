import type { Metadata } from "next";
import { CandidateCard, CandidateGrid } from "@/components/candidates/candidate-card";
import { CandidateFilters } from "@/components/candidates/candidate-filters";
import { SideTabs } from "@/components/candidates/side-tabs";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SIDE_LABELS, sideFromSlug } from "@/lib/candidates";
import { routes, withQuery } from "@/lib/routes";
import { candidateFiltersSchema, filterParams, hasFilters } from "@/lib/validation/candidate";
import { requireMatchmakerId } from "@/server/auth/session";
import { countCandidatesBySide, listCandidates } from "@/server/services/candidate-service";

export const metadata: Metadata = { title: "מועמדים" };

type SearchParams = Promise<Record<string, string | undefined>>;

export default async function CandidatesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const side = sideFromSlug(params.side);
  const filters = candidateFiltersSchema.parse(params);
  const matchmakerId = await requireMatchmakerId();
  const [{ items, total, pageCount }, counts] = await Promise.all([
    listCandidates(matchmakerId, side, filters),
    countCandidatesBySide(matchmakerId),
  ]);

  const labels = SIDE_LABELS[side];
  const isFiltered = hasFilters(filters);
  const hrefFor = (page: number) => withQuery("/candidates", { side: labels.slug, ...filterParams(filters), page });

  return (
    <>
      <PageHeader
        title="מועמדים"
        subtitle={isFiltered ? `${total} תוצאות` : undefined}
        actions={
          <LinkButton href={routes.newCandidate(side)} arrow>
            {labels.new}
          </LinkButton>
        }
      />
      <div className="relative mb-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <SideTabs active={side} counts={counts} />
        <CandidateFilters side={side} filters={filters} clearHref={routes.candidates(side)} />
      </div>

      {items.length === 0 ? (
        <EmptyState title={isFiltered ? "לא נמצאו תוצאות" : `עוד אין ${labels.many}`}>
          {isFiltered ? "כדאי לנסות חיפוש אחר" : "מוסיפים כרטיס ראשון ומתחילים לשדך"}
        </EmptyState>
      ) : (
        <CandidateGrid>
          {items.map((candidate, index) => (
            <li key={candidate.id} className="reveal">
              <CandidateCard candidate={candidate} index={index} />
            </li>
          ))}
        </CandidateGrid>
      )}
      <Pagination page={filters.page} pageCount={pageCount} hrefFor={hrefFor} />
    </>
  );
}
