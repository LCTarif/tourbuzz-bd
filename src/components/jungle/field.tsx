import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

/**
 * Form fields written on a field-journal page: label in small printed caps,
 * input sits on an ink baseline instead of a boxed rounded rectangle.
 */
const control =
  "w-full min-h-11 bg-transparent px-1 pb-1.5 pt-1 text-base text-text placeholder:text-muted/70 border-0 border-b-[1.5px] border-line-strong outline-none focus:border-[var(--focus)] aria-[invalid=true]:border-danger";

type FieldProps = { label: string; hint?: string; error?: string; id: string; children: ReactNode };

export function Field({ label, hint, error, id, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={id}
        className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm font-medium text-danger" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(control, className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(control, "ruled min-h-24 leading-8", className)} {...props} />;
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(control, "cursor-pointer", className)} {...props} />;
}
