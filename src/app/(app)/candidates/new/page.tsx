import type { Metadata } from "next";
import Link from "next/link";
import { CandidateForm } from "@/components/candidates/candidate-form";
import { PageHeader } from "@/components/ui/page-header";
import { fullName, SIDE_LABELS, sideFromSlug } from "@/lib/candidates";
import { routes } from "@/lib/routes";
import { requireMatchmakerId } from "@/server/auth/session";
import { getCandidateSummary } from "@/server/services/candidate-service";

export const metadata: Metadata = { title: "כרטיס חדש" };

type Props = { searchParams: Promise<{ side?: string; saved?: string }> };

export default async function NewCandidatePage({ searchParams }: Props) {
  const { side: slug, saved: savedId } = await searchParams;
  const side = sideFromSlug(slug);
  const saved = savedId ? await getCandidateSummary(await requireMatchmakerId(), savedId) : null;
  return (
    <>
      <PageHeader compact title={SIDE_LABELS[side].new} subtitle="רק שם פרטי ושם משפחה הם חובה, את השאר אפשר להשלים אחר כך" />
      {saved && (
        <p role="status" className="mb-4 bg-lime px-3 py-2 text-sm">
          הכרטיס של{" "}
          <Link href={routes.candidate(saved.id)} className="font-medium underline underline-offset-4">
            {fullName(saved)}
          </Link>{" "}
          נשמר
        </p>
      )}
      {/* A new key empties the form when it reopens for the other side */}
      <CandidateForm key={`${side}-${savedId}`} side={side} cancelHref={routes.candidates(side)} />
    </>
  );
}
