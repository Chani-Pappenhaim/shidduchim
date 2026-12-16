import type { Metadata } from "next";
import { AdminTabs } from "@/components/admin/admin-tabs";
import { Badge, type Tone } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { formatDateTime } from "@/lib/format";
import { withQuery } from "@/lib/routes";
import { feedbackKindLabel, type FeedbackKindValue } from "@/lib/validation/feedback";
import { pageNumberSchema } from "@/lib/validation/fields";
import { isSignedInAdmin, requireAdmin } from "@/server/auth/admin";
import { listAllFeedback } from "@/server/services/feedback-service";

// Everyone else sees the not-found title, so the tab does not reveal the page
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await isSignedInAdmin()) ? "משובים מהשדכנים" : "הדף לא נמצא" };
}

function feedbackCountLabel(total: number): string {
  if (total === 0) return "עוד לא התקבלו הודעות";
  return total === 1 ? "הודעה אחת מהשדכנים" : `${total} הודעות מהשדכנים`;
}

const KIND_TONES: Record<FeedbackKindValue, Tone> = { IDEA: "lime", BUG: "coral", PRAISE: "teal", OTHER: "mist" };

// Site admins read every message matchmakers sent through the feedback button
export default async function AdminFeedbackPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireAdmin();
  const page = pageNumberSchema.parse((await searchParams).page);
  const { items, total, pageCount } = await listAllFeedback(page);

  return (
    <>
      <PageHeader title="משובים" subtitle={feedbackCountLabel(total)} />
      <AdminTabs current="feedback" />
      {items.length === 0 ? (
        <EmptyState title="אין עדיין משובים">הודעות שהשדכנים שולחים מכפתור ״שדכי לנו רעיון״ יופיעו כאן</EmptyState>
      ) : (
        <ul className="flex flex-col gap-4">
          {items.map((item) => (
            <li key={item.id} className="border-2 border-ink bg-paper p-5">
              <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                <Badge tone={KIND_TONES[item.kind]}>{feedbackKindLabel(item.kind)}</Badge>
                <span className="font-bold">{item.matchmaker.name}</span>
                <a href={`mailto:${item.matchmaker.email}`} className="text-muted underline" dir="ltr">
                  {item.matchmaker.email}
                </a>
                <span className="text-muted">{formatDateTime(item.createdAt)}</span>
                {item.page && (
                  <span className="text-muted" dir="ltr">
                    {item.page}
                  </span>
                )}
              </div>
              <p className="whitespace-pre-wrap">{item.message}</p>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} pageCount={pageCount} hrefFor={(target) => withQuery("/admin/feedback", { page: target })} />
    </>
  );
}
