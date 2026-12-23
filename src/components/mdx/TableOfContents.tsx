"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { TocHeading } from "@/lib/posts";

/**
 * Distill-style floating table of contents for the left gutter of
 * `.distill-grid`. Gated at the same `min-[1400px]:` breakpoint as SideNote:
 * below it the gutter is too narrow for a readable column and the aside would
 * overflow, so narrower layouts use a disclosure above the article. At the
 * breakpoint the nav is right-aligned in the left track at the same 240px
 * width as SideNote's gutter, so it hugs the article column instead of the
 * viewport edge.
 *
 * Active-section tracking is position-based rather than IntersectionObserver's
 * `isIntersecting`, whose narrow band never activates for the leading sections:
 * they sit above the band until the page scrolls. Instead each heading's top
 * is compared against one threshold line, plus an explicit clamp to the last
 * heading once the document is scrolled to its end — without that clamp a
 * short final section can never cross the line before scrolling stops.
 */
const ACTIVE_LINE_RATIO = 0.2;

export function TableOfContents({ headings }: { headings: TocHeading[] }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const navigationId = useId();
  const toggleButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (headings.length === 0) return;

    // Cache DOM element references on setup to avoid calling document.getElementById
    // N times on every frame during 60 FPS scroll updates.
    const headingElements = headings.map((heading) => ({
      id: heading.id,
      el: document.getElementById(heading.id),
    }));

    let frame = 0;
    const updateActive = () => {
      frame = 0;
      const line = window.innerHeight * ACTIVE_LINE_RATIO;
      let next: string | null = headings[0].id;
      for (const item of headingElements) {
        // Fall back to document.getElementById if element was not present at setup time
        if (!item.el?.isConnected) item.el = document.getElementById(item.id);
        const el = item.el;
        if (el && el.getBoundingClientRect().top <= line) next = item.id;
      }
      // End-of-document clamp: a short final section can bottom out below the
      // threshold line, so once the page cannot scroll further the last heading
      // must win. The 2px slack absorbs fractional scroll/zoom positions.
      const atDocumentEnd =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      if (atDocumentEnd) next = headings[headings.length - 1].id;
      setActiveId(next);
    };

    const onScroll = () => {
      // Coalesce scroll events into one measurement per frame.
      if (frame === 0) frame = requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <div
      className="not-prose mb-6 min-[1400px]:mb-0 min-[1400px]:sticky min-[1400px]:top-24 min-[1400px]:ml-auto min-[1400px]:w-[240px]"
      onKeyDown={(event) => {
        if (expanded && event.key === "Escape") {
          event.preventDefault();
          setExpanded(false);
          toggleButtonRef.current?.focus();
        }
      }}
    >
      <button
        ref={toggleButtonRef}
        type="button"
        lang="en"
        aria-expanded={expanded}
        aria-controls={navigationId}
        onClick={() => setExpanded((value) => !value)}
        className="min-[1400px]:hidden inline-flex items-center justify-between gap-4 w-full rounded-xl border border-border bg-surface px-4 py-3 font-sans text-sm font-medium text-ink transition-colors hover:border-accent-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <span>Contents</span>
        <span aria-hidden="true" className="font-mono text-ink-muted">
          {expanded ? "−" : "+"}
        </span>
      </button>
      <nav
        id={navigationId}
        aria-label="Table of contents"
        className={`${expanded ? "block" : "hidden"} min-[1400px]:block mt-3 min-[1400px]:mt-0 max-h-[50dvh] min-[1400px]:max-h-[calc(100dvh-8rem)] overflow-y-auto`}
      >
        <p lang="en" className="hidden min-[1400px]:block font-sans text-[11px] font-semibold tracking-widest text-ink-muted uppercase mb-3">
          Contents
        </p>
        <ul className="space-y-0.5 border-l border-border-subtle font-sans">
          {headings.map((heading) => {
            const active = activeId === heading.id;
            return (
              <li key={heading.id}>
                <a
                  href={`#${heading.id}`}
                  onClick={(event) => {
                    // Keep desktop navigation and new-tab/window gestures native.
                    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    if (window.matchMedia("(min-width: 1400px)").matches) return;
                    const target = document.getElementById(heading.id);
                    if (!target) return;
                    setExpanded(false);
                    // Do not leave keyboard focus inside the now-hidden disclosure.
                    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
                    target.focus({ preventScroll: true });
                    // The anchor's default action preserves the hash and history.
                  }}
                  aria-current={active ? "location" : undefined}
                  className={`block text-[0.8125rem] leading-snug py-1.5 border-l-2 -ml-px pl-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-r-sm ${
                    heading.level === 3 ? "pl-6" : ""
                  } ${
                    active
                      ? "border-accent font-medium text-accent"
                      : "border-transparent text-ink-muted hover:text-ink"
                  }`}
                >
                  {heading.text}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
