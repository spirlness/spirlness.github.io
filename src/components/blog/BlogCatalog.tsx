"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import type { PostFrontmatter, TagCount } from "@/lib/posts";
import { EmptyState } from "@/components/ui/EmptyState";
import { SmartLink } from "@/components/ui/SmartLink";
import { PostCard } from "@/components/blog/PostCard";

export interface PostSummaryItem {
  post: PostFrontmatter;
  href: string;
  readingMinutes: number;
}

export function BlogCatalog({
  items,
  tags,
}: {
  items: PostSummaryItem[];
  tags: TagCount[];
}) {
  const [query, setQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return items.filter(({ post }) => {
      if (selectedTag && !post.tags.includes(selectedTag)) return false;
      if (!normalized) return true;
      const haystack = `${post.title} ${post.excerpt} ${post.tags.join(" ")} ${post.date}`.toLowerCase();
      return normalized.split(/\s+/).every((token) => haystack.includes(token));
    });
  }, [items, query, selectedTag]);

  if (items.length === 0) {
    return <EmptyState>No posts found yet. Check back soon!</EmptyState>;
  }

  return (
    <div>
      <div className="mb-12 space-y-4 border-b border-border pb-8 font-sans">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter articles by title, summary, or tag…"
            aria-label="Filter blog articles"
            className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-10 text-sm text-ink placeholder:text-ink-muted transition-colors focus:border-accent-border focus:outline-none focus:ring-2 focus:ring-accent/30"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear article filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-muted hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by tag">
            <button
              type="button"
              onClick={() => setSelectedTag(null)}
              aria-pressed={selectedTag === null}
              className={`rounded-full px-3 py-1 font-sans text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                selectedTag === null
                  ? "bg-pine text-white"
                  : "bg-surface-muted text-ink-secondary hover:bg-surface-hover hover:text-ink"
              }`}
            >
              All ({items.length})
            </button>
            {tags.map(({ tag, count }) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag((current) => (current === tag ? null : tag))}
                  aria-pressed={active}
                  className={`rounded-full border px-3 py-1 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    active
                      ? "border-accent bg-accent-soft text-accent font-medium"
                      : "border-border bg-surface text-ink-secondary hover:border-accent-border hover:text-accent"
                  }`}
                >
                  #{tag}
                  <span className="ml-1 opacity-70">{count}</span>
                </button>
              );
            })}
          </div>
        )}

        {(selectedTag || query.trim()) && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-ink-muted">
            <span>
              Showing {filtered.length} of {items.length}{" "}
              {items.length === 1 ? "article" : "articles"}
            </span>
            <div className="flex items-center gap-3">
              {selectedTag && (
                <SmartLink
                  href={`/blog/tag/${selectedTag}/`}
                  className="inline-flex items-center gap-1 font-medium text-accent hover:text-accent-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
                >
                  <span>Open #{selectedTag} archive</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </SmartLink>
              )}
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedTag(null);
                }}
                className="underline decoration-border underline-offset-4 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
              >
                Reset filters
              </button>
            </div>
          </div>
        )}
      </div>

      {filtered.length > 0 ? (
        <div className="space-y-10">
          {filtered.map(({ post, href, readingMinutes }) => (
            <PostCard
              key={post.slug}
              post={post}
              href={href}
              readingMinutes={readingMinutes}
              showTags
              showReadMore
            />
          ))}
        </div>
      ) : (
        <EmptyState>No articles match the current search or tag filter.</EmptyState>
      )}
    </div>
  );
}
