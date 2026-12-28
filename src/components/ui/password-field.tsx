"use client";

import { useState, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { control, describeField, FieldShell, type FieldProps } from "./field";

function EyeIcon({ crossed }: { crossed: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {crossed && <path d="M3 3l18 18" />}
    </svg>
  );
}

// Password input with a button that shows or hides what was typed
export function PasswordField({ label, error, hint, className, id, name, ...props }: FieldProps & Omit<ComponentProps<"input">, "type">) {
  const fieldId = id ?? name!;
  const [visible, setVisible] = useState(false);
  return (
    <FieldShell label={label} error={error} hint={hint} className={className} htmlFor={fieldId} required={props.required}>
      <div className="relative">
        <input
          id={fieldId}
          name={name}
          type={visible ? "text" : "password"}
          spellCheck={false}
          autoCapitalize="off"
          {...describeField(fieldId, { error, hint })}
          className={cn(control, "pl-12")}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "הסתרת הסיסמה" : "הצגת הסיסמה"}
          aria-pressed={visible}
          aria-controls={fieldId}
          title={visible ? "הסתרת הסיסמה" : "הצגת הסיסמה"}
          className="absolute inset-y-0 left-0 flex w-11 items-center justify-center text-muted hover:text-ink"
        >
          <EyeIcon crossed={visible} />
        </button>
      </div>
    </FieldShell>
  );
}
