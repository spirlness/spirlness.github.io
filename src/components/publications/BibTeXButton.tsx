"use client";

import { lazy, Suspense, useRef, useState } from "react";
import { Quote } from "lucide-react";

const BibTeXDialog = lazy(() => import("./BibTeXDialog"));

export function BibTeXButton({ bibtex }: { bibtex: string }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-outline-subtle bg-surface-low px-3.5 py-1.5 font-sans text-xs font-medium text-ink-secondary transition-colors hover:border-outline-strong hover:bg-surface-tonal hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card"
      >
        <Quote size={14} aria-hidden="true" />
        <span>BibTeX</span>
      </button>
      {open && (
        <Suspense fallback={<span role="status" className="sr-only">Loading citation dialog…</span>}>
          <BibTeXDialog bibtex={bibtex} onClose={() => setOpen(false)} restoreFocus={() => trigger.current?.focus()} />
        </Suspense>
      )}
    </>
  );
}
