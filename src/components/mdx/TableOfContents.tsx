"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { TocHeading } from "@/lib/posts";

const ACTIVE_LINE_RATIO = 0.2;

export function TableOfContents({ headings }: { headings: TocHeading[] }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const navigationId = useId();
  const toggleButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (headings.length === 0) return;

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
        if (!item.el?.isConnected) item.el = document.getElementById(item.id);
        const el = item.el;
        if (el && el.getBoundingClientRect().top <= line) next = item.id;
      }
      const atDocumentEnd =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      if (atDocumentEnd) next = headings[headings.length - 1].id;
      setActiveId(next);
    };

    const onScroll = () => {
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
        className="min-[1400px]:hidden inline-flex items-center justify-between gap-4 w-full rounded-xl border border-outline-subtle bg-surface-card px-4 py-3 font-sans text-sm font-medium text-ink transition-colors hover:border-outline-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
        <ul className="space-y-0.5 border-l border-outline-subtle/80 font-sans">
          {headings.map((heading) => {
            const active = activeId === heading.id;
            return (
              <li key={heading.id}>
                <a
                  href={`#${heading.id}`}
                  onClick={(event) => {
                    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    if (window.matchMedia("(min-width: 1400px)").matches) return;
                    const target = document.getElementById(heading.id);
                    if (!target) return;
                    setExpanded(false);
                    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
                    target.focus({ preventScroll: true });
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
