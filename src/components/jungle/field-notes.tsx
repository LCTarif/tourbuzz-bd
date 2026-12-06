"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type FieldNotesProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Small printed line above the title, e.g. "Field notes · Day 2". */
  kicker?: string;
  children: ReactNode;
  className?: string;
};

/**
 * Modal as a torn sheet from the field journal. Uses the native <dialog>:
 * focus trap, Esc to close and the backdrop come for free and are accessible.
 * On phones it rises from the bottom like a sheet.
 */
export function FieldNotes({ open, onClose, title, kicker, children, className }: FieldNotesProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-labelledby="field-notes-title"
      className={cn(
        "torn-top paper-grain m-0 mt-auto w-full max-w-none bg-surface p-0 text-text backdrop:bg-[rgb(11_26_20/0.55)] sm:m-auto sm:max-w-lg",
        className,
      )}
    >
      <div className="max-h-[85dvh] overflow-y-auto px-5 pb-6 pt-7 sm:px-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            {kicker ? (
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">
                {kicker}
              </p>
            ) : null}
            <h2 id="field-notes-title" className="font-display text-2xl leading-tight">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="-mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] text-muted hover:bg-raised"
            aria-label="Close"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </dialog>
  );
}
