"use client";

import { useState, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { control, FieldShell, type FieldProps } from "./field";

// Password input with a button that shows or hides what was typed
export function PasswordField({ label, error, hint, className, id, name, ...props }: FieldProps & Omit<ComponentProps<"input">, "type">) {
  const fieldId = id ?? name!;
  const [visible, setVisible] = useState(false);
  return (
    <FieldShell label={label} error={error} hint={hint} className={className} htmlFor={fieldId}>
      <div className="relative">
        <input
          id={fieldId}
          name={name}
          type={visible ? "text" : "password"}
          dir="ltr"
          spellCheck={false}
          autoCapitalize="off"
          aria-invalid={!!error || undefined}
          className={cn(control, "ps-24")}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-pressed={visible}
          aria-controls={fieldId}
          className="absolute inset-y-0 left-0 px-3 text-sm font-medium underline-offset-2 hover:underline"
        >
          {visible ? "הסתרה" : "הצגת סיסמה"}
        </button>
      </div>
    </FieldShell>
  );
}
