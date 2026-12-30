"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { FormState } from "@/lib/form-state";
import { buttonStyles, type ButtonSize } from "./button-styles";

const ClosePopover = createContext<(() => void) | null>(null);

// Closes the popover around a form once the form is saved. Returns whether there is one around it
export function useCloseOnSuccess(state: FormState): boolean {
  const close = useContext(ClosePopover);
  useEffect(() => {
    if (state.success) close?.();
  }, [state, close]);
  return close !== null;
}

type Props = {
  size?: ButtonSize;
  label: ReactNode;
  // Highlighted when what is inside currently applies, e.g. an active filter
  active?: boolean;
  children: ReactNode;
};

// Button that opens a panel over the page, without moving what is under it, and brings the whole panel into view.
// The panel is placed by the nearest positioned ancestor, and its fields stay part of the surrounding form while it is
// closed. The empty strip under it leaves room to scroll it clear of the fixed footer
export function PopoverButton({ label, size = "md", active = false, children }: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    button.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>("input:not([type=hidden]), select, textarea")?.focus();
    panel.current?.scrollIntoView({ block: "nearest" });
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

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
        className={buttonStyles("secondary", size, active ? "bg-lime hover:bg-lime" : undefined)}
      >
        {label}
      </button>
      <div ref={panel} id={panelId} hidden={!open} className="absolute start-0 top-full z-30 mt-2 w-full max-w-2xl border-2 border-ink bg-paper p-4 shadow-pop after:absolute after:top-full after:h-16 after:w-px">
        <ClosePopover value={close}>{children}</ClosePopover>
      </div>
    </div>
  );
}
