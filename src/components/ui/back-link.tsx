import Link from "next/link";
import type { ReactNode } from "react";

// Link above a page's title, back to where the page belongs
export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex min-h-8 items-center self-start text-sm text-muted hover:text-ink">
      → {children}
    </Link>
  );
}
