"use client";

import { Check, Copy } from "lucide-react";
import { useClipboard } from "@/hooks/useClipboard";

export function MathCopyButton({ equation }: { equation: string }) {
  const { status, copy } = useClipboard();
  const copied = status === "copied";

  return (
    <button
      type="button"
      onClick={() => void copy(equation)}
      aria-label={copied ? "LaTeX copied to clipboard" : "Copy LaTeX equation"}
      title={copied ? "Copied LaTeX" : "Copy LaTeX"}
      className="not-prose inline-flex items-center gap-1 rounded-md border border-outline-subtle bg-surface-card px-2 py-1 font-sans text-[11px] font-medium text-ink-muted opacity-0 shadow-xs transition-[opacity,color,border-color,background-color] duration-150 hover:border-accent-border hover:text-accent focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent group-hover/math:opacity-100 group-focus-within/math:opacity-100"
    >
      {copied ? (
        <>
          <Check className="size-3 text-accent" aria-hidden="true" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy className="size-3" aria-hidden="true" />
          <span>LaTeX</span>
        </>
      )}
    </button>
  );
}
