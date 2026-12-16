import type { Metadata } from "next";
import { AdminTabs } from "@/components/admin/admin-tabs";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { isSignedInAdmin, requireAdmin } from "@/server/auth/admin";
import { getUsageStats } from "@/server/services/usage-stats-service";

// Everyone else sees the not-found title, so the tab does not reveal the page
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await isSignedInAdmin()) ? "נתוני שימוש" : "הדף לא נמצא" };
}

function Stat({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <div className="border-2 border-ink bg-paper p-5">
      <p className="font-display text-6xl leading-none">{value.toLocaleString("he-IL")}</p>
      <p className="mt-2 font-medium">{label}</p>
      {note && <p className="mt-1 text-sm text-muted">{note}</p>}
    </div>
  );
}

// Site-wide usage in numbers only: how many signed up and how much the system is used, never by whom
export default async function AdminStatsPage() {
  await requireAdmin();
  const stats = await getUsageStats();
  const peak = Math.max(1, ...stats.signupsByMonth.map((month) => month.count));

  return (
    <>
      <PageHeader title="נתוני שימוש" subtitle="מספרים כלליים בלבד, בלי שמות ובלי פרטים של אף שדכן" />
      <AdminTabs current="stats" />
      <div className="flex flex-col gap-12">
        <Section title="שדכנים">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <Stat label="חשבונות פתוחים" value={stats.matchmakers.total} />
            <Stat label="הצטרפו השבוע" value={stats.matchmakers.newThisWeek} note="7 ימים אחרונים" />
            <Stat label="הצטרפו החודש" value={stats.matchmakers.newThisMonth} note="30 ימים אחרונים" />
            <Stat label="פעילים השבוע" value={stats.matchmakers.activeThisWeek} note="הוסיפו או עדכנו משהו" />
            <Stat label="פעילים החודש" value={stats.matchmakers.activeThisMonth} note="הוסיפו או עדכנו משהו" />
          </div>
        </Section>

        <Section title="שימוש במערכת">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat label="כרטיסי מועמדים" value={stats.totals.candidates} note={`בממוצע ${stats.candidatesPerMatchmaker} לשדכן`} />
            <Stat label="הצעות שידוך" value={stats.totals.introductions} />
            <Stat label="פגישות" value={stats.totals.meetings} />
            <Stat label="אירוסין" value={stats.totals.engagements} />
            <Stat label="תזכורות" value={stats.totals.reminders} />
            <Stat label="רעיונות ומשובים" value={stats.totals.feedback} />
          </div>
        </Section>

        <Section title="הצטרפות לפי חודש">
          <ul className="flex flex-col gap-2">
            {stats.signupsByMonth.map((month) => (
              <li key={month.key} className="grid grid-cols-[8rem_1fr_3rem] items-center gap-3">
                <span className="text-sm">{month.label}</span>
                <span className="h-6 bg-mist">
                  <span className="block h-full bg-lime" style={{ width: `${(month.count / peak) * 100}%` }} />
                </span>
                <span className="text-sm font-bold">{month.count}</span>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </>
  );
}
