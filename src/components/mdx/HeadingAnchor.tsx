"use client";

import { Check, Link2 } from "lucide-react";
import { useClipboard } from "@/hooks/useClipboard";

export function HeadingAnchor({ id }: { id: string }) {
  const { status, copy } = useClipboard();
  const copied = status === "copied";

  function handleCopy() {
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    window.history.replaceState(null, "", `#${id}`);
    void copy(url);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? "Section link copied" : "Copy link to section"}
      title={copied ? "Copied section link" : "Copy link to section"}
      className="not-prose ml-2 inline-flex size-7 items-center justify-center rounded-md align-middle text-ink-muted opacity-0 transition-[opacity,color,background-color] duration-150 hover:bg-surface-muted hover:text-accent focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent group-hover/heading:opacity-100 group-focus-within/heading:opacity-100"
    >
      {copied ? (
        <Check className="size-3.5 text-accent" aria-hidden="true" />
      ) : (
        <Link2 className="size-3.5" aria-hidden="true" />
      )}
    </button>
  );
}
