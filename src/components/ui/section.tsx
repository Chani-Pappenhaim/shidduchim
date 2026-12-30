import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = {
  title: string;
  actions?: ReactNode;
  // Set when an action opens a panel: it is placed under the title row and must stay above the next sections
  hasPopover?: boolean;
  children: ReactNode;
};

export function Section({ title, actions, hasPopover = false, children }: Props) {
  return (
    <section className={hasPopover ? undefined : "reveal"}>
      <div className={cn("mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1", hasPopover && "relative")}>
        <h2 className="font-display text-3xl">{title}</h2>
        {actions && <div className="flex items-center gap-3">{actions}</div>}
      </div>
      {children}
    </section>
  );
}
