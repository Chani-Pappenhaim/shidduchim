import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export const control =
  "w-full border-2 border-ink bg-paper px-3 py-2.5 text-base text-ink placeholder:text-muted focus:shadow-[4px_4px_0_0_var(--color-lime)] aria-[invalid=true]:border-danger";

export type FieldProps = { label: string; error?: string[] | string; hint?: string; className?: string };

const messageId = (fieldId: string) => `${fieldId}-message`;

// Accessibility attributes that tie a control to the error or hint shown under it
export function describeField(fieldId: string, { error, hint }: Pick<FieldProps, "error" | "hint">) {
  return { "aria-invalid": !!error || undefined, "aria-describedby": error || hint ? messageId(fieldId) : undefined };
}

type ShellProps = FieldProps & { htmlFor: string; required?: boolean; children: ReactNode };

export function FieldShell({ label, error, hint, className, htmlFor, required, children }: ShellProps) {
  const message = Array.isArray(error) ? error[0] : error;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
        {/* Screen readers already announce the control itself as required */}
        {required && <span aria-hidden className="text-danger"> *</span>}
      </label>
      {children}
      {(message || hint) && (
        <p id={messageId(htmlFor)} className={cn("text-sm", message ? "text-danger" : "text-muted")}>
          {message || hint}
        </p>
      )}
    </div>
  );
}

export function TextField({ label, error, hint, className, id, name, ...props }: FieldProps & ComponentProps<"input">) {
  const fieldId = id ?? name!;
  return (
    <FieldShell label={label} error={error} hint={hint} className={className} htmlFor={fieldId} required={props.required}>
      <input id={fieldId} name={name} {...describeField(fieldId, { error, hint })} className={cn(control, "h-12")} {...props} />
    </FieldShell>
  );
}

export function TextAreaField({ label, error, hint, className, id, name, ...props }: FieldProps & ComponentProps<"textarea">) {
  const fieldId = id ?? name!;
  return (
    <FieldShell label={label} error={error} hint={hint} className={className} htmlFor={fieldId} required={props.required}>
      <textarea id={fieldId} name={name} rows={4} {...describeField(fieldId, { error, hint })} className={cn(control, "resize-y")} {...props} />
    </FieldShell>
  );
}

export function SelectField({ label, error, hint, className, id, name, children, ...props }: FieldProps & ComponentProps<"select">) {
  const fieldId = id ?? name!;
  return (
    <FieldShell label={label} error={error} hint={hint} className={className} htmlFor={fieldId} required={props.required}>
      {/* Remounted when the submitted value changes, so a rejected form keeps the choice */}
      <select key={String(props.defaultValue)} id={fieldId} name={name} {...describeField(fieldId, { error, hint })} className={cn(control, "h-12")} {...props}>
        {children}
      </select>
    </FieldShell>
  );
}

type CheckboxProps = Omit<FieldProps, "label"> & { label: ReactNode } & ComponentProps<"input">;

export function CheckboxField({ label, error, hint, className, id, name, ...props }: CheckboxProps) {
  const fieldId = id ?? name!;
  const message = Array.isArray(error) ? error[0] : error;
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label htmlFor={fieldId} className="flex cursor-pointer items-center gap-3 font-medium">
        <input id={fieldId} name={name} type="checkbox" className="size-5 shrink-0 cursor-pointer accent-ink" {...describeField(fieldId, { error, hint })} {...props} />
        {label}
      </label>
      {(message || hint) && (
        <p id={messageId(fieldId)} className={cn("text-sm", message ? "text-danger" : "text-muted")}>
          {message || hint}
        </p>
      )}
    </div>
  );
}
