import type { ReactNode } from "react";
import { Wordmark } from "@/components/brand/wordmark";
import { CONTACT_EMAIL } from "@/lib/contact";

export function Clause({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t-2 border-ink pt-6">
      <h2 className="mb-3 font-display text-4xl">{title}</h2>
      <div className="flex flex-col gap-3 leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}

// Layout of the public policy pages: title, last update and a column of clauses
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 md:px-8">
      <Wordmark />
      <header className="mb-10 mt-12 border-b-2 border-ink pb-5">
        <h1 className="font-display text-6xl md:text-7xl">{title}</h1>
        <p className="mt-2 text-muted">עודכן לאחרונה: {updated}</p>
      </header>
      <div className="flex flex-col gap-10">{children}</div>
    </main>
  );
}

export function ContactEmailLink() {
  return (
    <a href={`mailto:${CONTACT_EMAIL}`} dir="ltr" className="font-medium text-ink underline underline-offset-4">
      {CONTACT_EMAIL}
    </a>
  );
}
