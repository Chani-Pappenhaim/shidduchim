import type { ReactNode } from "react";

type Props = { mark: string; title: string; children: ReactNode; actions: ReactNode; reference?: string };

// Full-width friendly message for a missing page or an unexpected failure
export function ErrorScreen({ mark, title, children, actions, reference }: Props) {
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-start gap-6 px-4 py-16 md:py-24">
      <p aria-hidden className="bg-lime px-4 font-display text-8xl leading-none md:text-9xl">
        {mark}
      </p>
      <h1 className="font-display text-5xl md:text-7xl">{title}</h1>
      <div className="max-w-xl text-lg text-ink-soft">{children}</div>
      <div className="flex flex-wrap gap-3">{actions}</div>
      {reference && (
        <p className="text-xs text-muted">
          קוד תקלה: <span dir="ltr">{reference}</span>
        </p>
      )}
    </section>
  );
}
