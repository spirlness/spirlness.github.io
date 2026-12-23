"use client";

import { Check, Link2 } from "lucide-react";
import { useClipboard } from "@/hooks/useClipboard";

export function CopyPostLinkButton() {
  const { status, copy } = useClipboard();
  const copied = status === "copied";

  return (
    <button
      type="button"
      onClick={() => void copy(window.location.href)}
      className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-outline-subtle bg-surface-card px-3.5 py-1.5 font-sans text-xs font-medium text-ink-secondary transition-colors hover:border-outline-strong hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
    >
      {copied ? (
        <>
          <Check className="size-3.5 text-accent" aria-hidden="true" />
          <span>Link copied</span>
        </>
      ) : (
        <>
          <Link2 className="size-3.5" aria-hidden="true" />
          <span>Copy link</span>
        </>
      )}
    </button>
  );
}
