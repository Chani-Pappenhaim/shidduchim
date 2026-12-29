"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { buttonStyles } from "./button-styles";

type Props = {
  label: ReactNode;
  // Highlighted when what is inside currently applies, e.g. an active filter
  active?: boolean;
  children: ReactNode;
};

// Button that opens a panel over the page, without moving what is under it. The panel is placed by the nearest
// positioned ancestor, and its fields stay part of the surrounding form while it is closed
export function PopoverButton({ label, active = false, children }: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>("input, select")?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={root}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        className={buttonStyles("secondary", "md", active ? "bg-lime hover:bg-lime" : undefined)}
      >
        {label}
      </button>
      <div ref={panel} id={panelId} hidden={!open} className="absolute start-0 top-full z-30 mt-2 w-full max-w-2xl border-2 border-ink bg-paper p-4 shadow-pop">
        {children}
      </div>
    </div>
  );
}
