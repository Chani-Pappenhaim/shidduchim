import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = {
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  // Optional visual next to the title, hidden on small screens
  decoration?: ReactNode;
  // Smaller title and margins, for pages that are mostly a form
  compact?: boolean;
};

// Large editorial page title with optional actions
export function PageHeader({ title, subtitle, actions, decoration, compact = false }: Props) {
  return (
    <header className={cn("flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink", compact ? "mb-4 pb-3" : "mb-8 pb-5")}>
      <div className="flex items-center gap-5">
        <div>
          <h1 className={cn("font-display", compact ? "text-5xl" : "text-6xl md:text-7xl")}>{title}</h1>
          {subtitle && <p className={cn("text-muted", compact ? "mt-1 text-sm" : "mt-2")}>{subtitle}</p>}
        </div>
        {decoration && <div className="hidden md:block">{decoration}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
