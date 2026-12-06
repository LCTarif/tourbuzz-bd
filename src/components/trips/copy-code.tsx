"use client";

import { useState } from "react";
import { Button } from "@/components/jungle/button";

/** Copies the invite code (falls back to selecting it when the clipboard is blocked). */
export function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const el = document.getElementById(`code-${code}`);
      if (el) window.getSelection()?.selectAllChildren(el);
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span
        id={`code-${code}`}
        className="rounded-[var(--radius-ticket)] border-[1.5px] border-dashed border-line-strong bg-raised px-3 py-1.5 font-display text-2xl tracking-[0.3em] text-text"
      >
        {code}
      </span>
      <Button variant="outline" size="sm" className="min-h-11" onClick={copy} aria-live="polite">
        {copied ? "Copied!" : "Code copy koro"}
      </Button>
    </div>
  );
}
