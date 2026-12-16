import { FilterTabs } from "@/components/ui/filter-tabs";

const ADMIN_PAGES = [
  { key: "stats", label: "נתונים", href: "/admin/stats" },
  { key: "feedback", label: "משובים", href: "/admin/feedback" },
] as const;

export type AdminPage = (typeof ADMIN_PAGES)[number]["key"];

// Switches between the admin pages
export function AdminTabs({ current }: { current: AdminPage }) {
  return <FilterTabs label="עמודי ניהול" className="mb-8" tabs={ADMIN_PAGES.map((page) => ({ ...page, selected: page.key === current }))} />;
}
