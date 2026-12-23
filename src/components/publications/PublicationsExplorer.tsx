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
    <div id="publications" className="scroll-mt-28 space-y-10">
      {entries.length > 1 && (
        <div className="rounded-2xl border border-outline-subtle bg-surface-card p-4 sm:p-5 space-y-3.5 font-sans">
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
              className="w-full rounded-xl border border-outline-subtle bg-surface py-2.5 pl-10 pr-10 text-sm text-ink placeholder:text-ink-muted transition-colors focus:border-accent-border focus:outline-none focus:ring-2 focus:ring-accent/30"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear publication search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-muted hover:bg-surface-low hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {years.length > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Filter publications by year"
              >
                <button
                  type="button"
                  onClick={() => setSelectedYear("all")}
                  aria-pressed={selectedYear === "all"}
                  className={`min-h-8 rounded-full border px-3.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    selectedYear === "all"
                      ? "border-brand bg-brand text-white"
                      : "border-outline-subtle bg-surface-low text-ink-secondary hover:border-outline-strong hover:bg-surface-tonal"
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
                    className={`min-h-8 rounded-full border px-3.5 py-1 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      selectedYear === year
                        ? "border-brand bg-brand text-white"
                        : "border-outline-subtle bg-surface-low text-ink-secondary hover:border-outline-strong hover:bg-surface-tonal"
                    }`}
                  >
                    {year}
                  </button>
                ))}
              </div>
              <span className="font-mono text-xs text-ink-muted">
                {filtered.length} / {entries.length} shown
              </span>
            </div>
          )}
        </div>
      )}

      {grouped.length > 0 ? (
        grouped.map(([year, list]) => (
          <section
            key={year}
            className="grid gap-4 md:grid-cols-[5.5rem_1fr] md:gap-8"
          >
            <div className="md:pt-2">
              <h2 className="inline-flex items-center rounded-full border border-brand/20 bg-brand-container px-3.5 py-1 font-mono text-sm font-medium text-on-brand-container md:sticky md:top-24">
                {year}
              </h2>
            </div>
            <div className="rounded-2xl border border-outline-subtle bg-surface-card px-6 sm:px-7 divide-y divide-outline-subtle/75">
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
