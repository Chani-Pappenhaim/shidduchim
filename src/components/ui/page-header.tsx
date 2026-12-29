import type { ReactNode } from "react";

type Props = {
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  // Optional visual next to the title, hidden on small screens
  decoration?: ReactNode;
};

// Editorial page title with optional actions, kept low so the content starts high on the page
export function PageHeader({ title, subtitle, actions, decoration }: Props) {
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-3">
      <div className="flex items-center gap-5">
        <div>
          <h1 className="font-display text-5xl">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        </div>
        {decoration && <div className="hidden md:block">{decoration}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
