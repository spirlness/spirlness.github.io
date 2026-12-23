"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowDown, ExternalLink, X } from "lucide-react";
import type { Publication } from "@/lib/bibtex";
import { getPublicationLinks } from "@/lib/publication-links";

interface ActiveCitation {
  index: number;
  pub: Publication;
  top?: number;
  bottom?: number;
  left: number;
}

interface LightboxImage {
  src: string;
  alt: string;
}

const POPOVER_MAX_WIDTH = 352;
const VIEWPORT_MARGIN = 16;

export function ArticleEnhancer({
  references,
  className,
  children,
}: {
  references: Publication[];
  className?: string;
  children: ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [citation, setCitation] = useState<ActiveCitation | null>(null);
  const [lightbox, setLightbox] = useState<LightboxImage | null>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== undefined) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = undefined;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setCitation(null);
    }, 180);
  }, [clearCloseTimer]);

  const showCitationFor = useCallback(
    (anchor: HTMLAnchorElement) => {
      const rawIndex = anchor.getAttribute("data-citation-index");
      if (!rawIndex) return;
      const index = Number.parseInt(rawIndex, 10);
      if (!Number.isFinite(index) || index < 1 || index > references.length) return;
      const pub = references[index - 1];
      if (!pub) return;

      clearCloseTimer();
      const rect = anchor.getBoundingClientRect();
      const width = Math.min(POPOVER_MAX_WIDTH, window.innerWidth - VIEWPORT_MARGIN * 2);
      const preferredLeft = rect.left + rect.width / 2 - width / 2;
      const left = Math.max(
        VIEWPORT_MARGIN,
        Math.min(preferredLeft, window.innerWidth - width - VIEWPORT_MARGIN)
      );
      const showAbove = rect.top > 250;

      setCitation(
        showAbove
          ? { index, pub, bottom: window.innerHeight - rect.top + 10, left }
          : { index, pub, top: rect.bottom + 10, left }
      );
    },
    [clearCloseTimer, references]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const findCitationAnchor = (target: EventTarget | null) =>
      target instanceof Element
        ? (target.closest("a[data-citation-index]") as HTMLAnchorElement | null)
        : null;

    const onMouseOver = (event: MouseEvent) => {
      const anchor = findCitationAnchor(event.target);
      if (anchor) showCitationFor(anchor);
    };

    const onMouseOut = (event: MouseEvent) => {
      const anchor = findCitationAnchor(event.target);
      if (anchor) scheduleClose();
    };

    const onFocusIn = (event: FocusEvent) => {
      const anchor = findCitationAnchor(event.target);
      if (anchor) showCitationFor(anchor);
    };

    const onFocusOut = (event: FocusEvent) => {
      const anchor = findCitationAnchor(event.target);
      if (anchor) scheduleClose();
    };

    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof HTMLImageElement)) return;
      // Ignore images inside links so anchor navigation stays intact.
      if (event.target.closest("a")) return;
      const src = event.target.currentSrc || event.target.src;
      if (!src) return;
      setLightbox({ src, alt: event.target.alt || "Article figure" });
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && citation) {
        clearCloseTimer();
        setCitation(null);
      }
    };

    const onScroll = () => {
      if (citation) {
        clearCloseTimer();
        setCitation(null);
      }
    };

    container.addEventListener("mouseover", onMouseOver);
    container.addEventListener("mouseout", onMouseOut);
    container.addEventListener("focusin", onFocusIn);
    container.addEventListener("focusout", onFocusOut);
    container.addEventListener("click", onClick);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      clearCloseTimer();
      container.removeEventListener("mouseover", onMouseOver);
      container.removeEventListener("mouseout", onMouseOut);
      container.removeEventListener("focusin", onFocusIn);
      container.removeEventListener("focusout", onFocusOut);
      container.removeEventListener("click", onClick);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll);
    };
  }, [citation, clearCloseTimer, scheduleClose, showCitationFor]);

  const citationLinks = citation
    ? getPublicationLinks(citation.pub, ["pdf", "arxiv", "project", "code", "doi"]).slice(0, 3)
    : [];

  return (
    <div ref={containerRef} className={className}>
      {children}

      {citation && (
        <div
          role="dialog"
          aria-label={`Citation [${citation.index}] preview`}
          onMouseEnter={clearCloseTimer}
          onMouseLeave={scheduleClose}
          style={{
            top: citation.top,
            bottom: citation.bottom,
            left: citation.left,
            width: `min(${POPOVER_MAX_WIDTH}px, calc(100vw - ${VIEWPORT_MARGIN * 2}px))`,
          }}
          className="not-prose animate-popover-enter fixed z-50 rounded-xl border border-outline-subtle bg-surface-card p-4 font-sans text-left shadow-[0_20px_50px_-20px_rgba(16,24,23,0.42)]"
        >
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="rounded-full bg-accent-container px-2 py-0.5 font-mono text-[11px] font-medium text-accent">
              [{citation.index}]
            </span>
            {citation.pub.year && (
              <span className="font-mono text-[11px] text-ink-muted">
                {citation.pub.year}
              </span>
            )}
          </div>
          <p className="font-serif text-[0.9375rem] font-medium leading-snug text-ink">
            {citation.pub.title}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
            {citation.pub.authors}
          </p>
          {(citation.pub.journal || citation.pub.booktitle) && (
            <p className="mt-1 text-xs italic text-ink-muted">
              {citation.pub.journal || citation.pub.booktitle}
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-outline-subtle/70 pt-2.5 text-xs font-medium">
            <a
              href={`#ref-${citation.index}`}
              onClick={() => setCitation(null)}
              className="inline-flex items-center gap-1 text-accent hover:text-accent-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
            >
              <ArrowDown className="size-3" aria-hidden="true" />
              <span>References</span>
            </a>
            {citationLinks.map((link) => (
              <a
                key={link.kind}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-ink-secondary hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
              >
                <span>{link.label}</span>
                <ExternalLink className="size-3" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      )}

      <Dialog.Root
        open={lightbox !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setLightbox(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="animate-overlay-enter fixed inset-0 z-50 bg-[var(--overlay-scrim)] backdrop-blur-xs" />
          <Dialog.Content
            aria-modal="true"
            className="animate-dialog-enter fixed left-1/2 top-1/2 z-50 flex max-h-[92dvh] w-[calc(100%-2rem)] max-w-5xl -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-3 rounded-2xl border border-outline-subtle bg-surface-card p-4 shadow-2xl focus:outline-none sm:p-5"
          >
            <Dialog.Title className="sr-only">
              {lightbox?.alt ?? "Image preview"}
            </Dialog.Title>
            <Dialog.Description className="sr-only">
              Enlarged article image preview. Press Escape or click Close to dismiss.
            </Dialog.Description>
            <div className="flex w-full items-center justify-between gap-4 font-sans">
              <p className="truncate text-xs text-ink-secondary">
                {lightbox?.alt}
              </p>
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close image preview"
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-outline-subtle bg-surface text-ink-secondary transition-colors hover:border-outline-strong hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </Dialog.Close>
            </div>
            {lightbox && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={lightbox.src}
                alt={lightbox.alt}
                className="max-h-[78dvh] max-w-full rounded-lg object-contain"
              />
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
