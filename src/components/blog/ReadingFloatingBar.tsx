"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, List, X } from "lucide-react";
import type { TocHeading } from "@/lib/posts";

export function ReadingFloatingBar({ headings }: { headings: TocHeading[] }) {
  const [visible, setVisible] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const shouldShow = window.scrollY > 420;
      setVisible(shouldShow);
      if (!shouldShow) setTocOpen(false);

      if (headings.length > 0) {
        const line = window.innerHeight * 0.22;
        let next = headings[0].id;
        for (const heading of headings) {
          const el = document.getElementById(heading.id);
          if (el && el.getBoundingClientRect().top <= line) next = heading.id;
        }
        const atEnd =
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 2;
        if (atEnd) next = headings[headings.length - 1].id;
        setActiveId(next);
      }
    };

    const onScroll = () => {
      if (frame === 0) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [headings]);

  useEffect(() => {
    if (!tocOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setTocOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [tocOpen]);

  if (!visible) return null;

  return (
    <div className="not-prose fixed bottom-6 right-5 z-30 flex flex-col items-end gap-2.5 font-sans sm:right-8">
      {tocOpen && headings.length > 0 && (
        <nav
          aria-label="Quick table of contents"
          className="animate-popover-enter min-[1400px]:hidden max-h-[52dvh] w-68 max-w-[calc(100vw-2.5rem)] overflow-y-auto rounded-2xl border border-outline-subtle bg-surface-card/95 p-4 shadow-[0_18px_48px_-18px_rgba(16,24,23,0.4)] backdrop-blur-md"
        >
          <div className="mb-2.5 flex items-center justify-between border-b border-outline-subtle/70 pb-2">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
              On this page
            </span>
            <button
              type="button"
              onClick={() => {
                setTocOpen(false);
                buttonRef.current?.focus();
              }}
              aria-label="Close quick table of contents"
              className="rounded-md p-1 text-ink-muted hover:bg-surface-low hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </div>
          <ul className="space-y-1 border-l border-outline-subtle/70">
            {headings.map((heading) => {
              const active = activeId === heading.id;
              return (
                <li key={heading.id}>
                  <a
                    href={`#${heading.id}`}
                    onClick={() => setTocOpen(false)}
                    aria-current={active ? "location" : undefined}
                    className={`block border-l-2 -ml-px py-1 text-xs leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-r-sm ${
                      heading.level === 3 ? "pl-5" : "pl-3"
                    } ${
                      active
                        ? "border-accent font-medium text-accent"
                        : "border-transparent text-ink-secondary hover:text-accent"
                    }`}
                  >
                    {heading.text}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      <div className="flex items-center gap-2 rounded-full border border-outline-subtle bg-surface-card/95 p-1.5 shadow-[0_12px_32px_-12px_rgba(16,24,23,0.3)] backdrop-blur-md">
        {headings.length > 0 && (
          <button
            ref={buttonRef}
            type="button"
            onClick={() => setTocOpen((open) => !open)}
            aria-expanded={tocOpen}
            aria-label={tocOpen ? "Hide quick contents" : "Open quick contents"}
            className="min-[1400px]:hidden inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-ink-secondary transition-colors hover:bg-surface-low hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <List className="size-3.5" aria-hidden="true" />
            <span>Contents</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          title="Back to top"
          className="inline-flex size-9 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-surface-low hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <ArrowUp className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
