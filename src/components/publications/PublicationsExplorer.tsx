"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import type { Publication } from "@/lib/bibtex";
import { EmptyState } from "@/components/ui/EmptyState";
import { PublicationItem } from "@/components/publications/PublicationItem";

export interface PublicationEntry {
  pub: Publication;
  bibtex: string;
}

export function PublicationsExplorer({
  entries,
}: {
  entries: PublicationEntry[];
}) {
  const [query, setQuery] = useState("");
  const [selectedYear, setSelectedYear] = useState<string>("all");

  const years = useMemo(() => {
    const present = new Set<string>();
    for (const { pub } of entries) {
      present.add(pub.year || "Other");
    }
    return Array.from(present).sort((a, b) => parseInt(b, 10) - parseInt(a, 10));
  }, [entries]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return entries.filter(({ pub }) => {
      const year = pub.year || "Other";
      if (selectedYear !== "all" && year !== selectedYear) return false;
      if (!normalized) return true;
      const haystack = `${pub.title} ${pub.authors} ${pub.journal ?? ""} ${pub.booktitle ?? ""} ${year}`.toLowerCase();
      return normalized.split(/\s+/).every((token) => haystack.includes(token));
    });
  }, [entries, query, selectedYear]);

  const grouped = useMemo(() => {
    const map = new Map<string, PublicationEntry[]>();
    for (const entry of filtered) {
      const year = entry.pub.year || "Other";
      const list = map.get(year) ?? [];
      list.push(entry);
      map.set(year, list);
    }
    return Array.from(map.entries()).sort(
      (a, b) => parseInt(b[0], 10) - parseInt(a[0], 10)
    );
  }, [filtered]);

  if (entries.length === 0) {
    return <EmptyState>No publications listed yet.</EmptyState>;
  }

  return (
    <div id="publications" className="scroll-mt-24">
      {entries.length > 1 && (
        <div className="mb-10 space-y-3.5 border-b border-border pb-6 font-sans">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search publications by title, author, or venue…"
              aria-label="Search publications"
              className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-10 text-sm text-ink placeholder:text-ink-muted transition-colors focus:border-accent-border focus:outline-none focus:ring-2 focus:ring-accent/30"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear publication search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-muted hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {years.length > 1 && (
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter publications by year">
              <button
                type="button"
                onClick={() => setSelectedYear("all")}
                aria-pressed={selectedYear === "all"}
                className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  selectedYear === "all"
                    ? "bg-pine text-white"
                    : "bg-surface-muted text-ink-secondary hover:bg-surface-hover hover:text-ink"
                }`}
              >
                All ({entries.length})
              </button>
              {years.map((year) => (
                <button
                  key={year}
                  type="button"
                  onClick={() => setSelectedYear(year)}
                  aria-pressed={selectedYear === year}
                  className={`rounded-full px-3.5 py-1 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    selectedYear === year
                      ? "bg-pine text-white"
                      : "bg-surface-muted text-ink-secondary hover:bg-surface-hover hover:text-ink"
                  }`}
                >
                  {year}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {grouped.length > 0 ? (
        grouped.map(([year, list]) => (
          <section key={year} className="mb-12 relative">
            <div className="absolute -left-16 top-6 hidden lg:block">
              <span className="text-2xl font-display font-normal text-ink-muted/70 rotate-180 [writing-mode:vertical-lr]">
                {year}
              </span>
            </div>
            <h2 className="text-2xl font-display font-normal text-ink-muted mb-4 lg:sr-only">
              {year}
            </h2>
            <div className="space-y-1">
              {list.map(({ pub, bibtex }) => (
                <PublicationItem key={pub.id} pub={pub} bibtex={bibtex} />
              ))}
            </div>
          </section>
        ))
      ) : (
        <EmptyState>No publications match the current filter.</EmptyState>
      )}
    </div>
  );
}
