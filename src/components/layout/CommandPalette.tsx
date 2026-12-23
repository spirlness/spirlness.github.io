"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowRight,
  BookOpen,
  Compass,
  FileText,
  FolderGit2,
  Newspaper,
  Search,
  SunMoon,
  X,
} from "lucide-react";
import {
  filterSearchItems,
  type SearchIndexItem,
  type SearchItemKind,
} from "@/lib/search-filter";
import { toggleTheme } from "@/lib/theme";

export const OPEN_SEARCH_EVENT = "spirlness-open-search";

const KIND_LABELS: Record<SearchItemKind | "action", string> = {
  post: "Article",
  project: "Project",
  publication: "Paper",
  material: "Material",
  page: "Page",
  action: "Action",
};

function KindIcon({ kind }: { kind: SearchItemKind | "action" }) {
  switch (kind) {
    case "post":
      return <Newspaper className="size-4" aria-hidden="true" />;
    case "project":
      return <FolderGit2 className="size-4" aria-hidden="true" />;
    case "publication":
      return <BookOpen className="size-4" aria-hidden="true" />;
    case "material":
      return <FileText className="size-4" aria-hidden="true" />;
    case "action":
      return <SunMoon className="size-4" aria-hidden="true" />;
    default:
      return <Compass className="size-4" aria-hidden="true" />;
  }
}

type PaletteEntry =
  | { type: "link"; item: SearchIndexItem }
  | { type: "theme"; id: string; title: string; subtitle: string };

const THEME_ACTION_KEYWORDS = [
  "theme",
  "dark",
  "light",
  "mode",
  "appearance",
  "color",
  "深色",
  "暗色",
  "浅色",
  "主题",
];

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export function CommandPalette({ items }: { items: SearchIndexItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
        return;
      }
      if (
        !open &&
        event.key === "/" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !isEditableTarget(event.target)
      ) {
        event.preventDefault();
        setOpen(true);
      }
    };
    const onOpenEvent = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_SEARCH_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_SEARCH_EVENT, onOpenEvent);
    };
  }, [open]);

  const entries = useMemo<PaletteEntry[]>(() => {
    const matched = filterSearchItems(items, query, 12).map<PaletteEntry>(
      (item) => ({ type: "link", item })
    );

    const normalized = query.trim().toLowerCase();
    const includeThemeAction =
      !normalized ||
      THEME_ACTION_KEYWORDS.some((kw) => kw.includes(normalized) || normalized.includes(kw));

    if (includeThemeAction) {
      matched.push({
        type: "theme",
        id: "action-toggle-theme",
        title: "Toggle light / dark theme",
        subtitle: "Switch between warm paper and dark ink appearance",
      });
    }
    return matched;
  }, [items, query]);

  const activeIndex = entries.length > 0 ? Math.min(selectedIndex, entries.length - 1) : 0;

  function closePalette() {
    setOpen(false);
    setQuery("");
    setSelectedIndex(0);
  }

  function executeEntry(entry: PaletteEntry) {
    if (entry.type === "theme") {
      toggleTheme();
      closePalette();
      return;
    }
    const { href } = entry.item;
    closePalette();
    if (href.endsWith(".xml")) {
      window.location.assign(href);
    } else {
      router.push(href);
    }
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) closePalette();
        else setOpen(true);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="animate-overlay-enter fixed inset-0 z-50 bg-[var(--overlay-scrim)] backdrop-blur-[2px]" />
        <Dialog.Content
          aria-modal="true"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            inputRef.current?.focus();
          }}
          className="animate-palette-enter fixed left-1/2 top-[16vh] z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border border-outline-subtle bg-surface-card shadow-[0_28px_80px_-24px_rgba(12,18,17,0.45)] font-sans"
        >
          <Dialog.Title className="sr-only">Search site content and commands</Dialog.Title>
          <Dialog.Description className="sr-only">
            Search articles, open-source projects, publications, academic materials, and quick actions.
          </Dialog.Description>

          <div className="flex items-center gap-3 border-b border-outline-subtle px-4 py-3.5">
            <Search className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setSelectedIndex(0);
              }}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  setSelectedIndex((prev) =>
                    entries.length === 0 ? 0 : (prev + 1) % entries.length
                  );
                } else if (event.key === "ArrowUp") {
                  event.preventDefault();
                  setSelectedIndex((prev) =>
                    entries.length === 0
                      ? 0
                      : (prev - 1 + entries.length) % entries.length
                  );
                } else if (event.key === "Enter" && entries[activeIndex]) {
                  event.preventDefault();
                  executeEntry(entries[activeIndex]);
                }
              }}
              placeholder="Search articles, projects, papers, or commands…"
              aria-label="Search site"
              aria-controls="command-palette-results"
              aria-activedescendant={
                entries[activeIndex]
                  ? `palette-item-${entries[activeIndex].type === "theme" ? entries[activeIndex].id : entries[activeIndex].item.id}`
                  : undefined
              }
              className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedIndex(0);
                  inputRef.current?.focus();
                }}
                aria-label="Clear search query"
                className="rounded-md p-1 text-ink-muted hover:bg-surface-low hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close search dialog"
                className="hidden sm:inline-flex items-center rounded-md border border-outline-subtle bg-surface-low px-2 py-0.5 font-mono text-[11px] text-ink-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Esc
              </button>
            </Dialog.Close>
          </div>

          <div
            id="command-palette-results"
            role="listbox"
            aria-label="Search results"
            className="max-h-[min(56vh,26rem)] overflow-y-auto p-2"
          >
            {entries.length > 0 ? (
              entries.map((entry, idx) => {
                const isSelected = idx === activeIndex;
                const id = entry.type === "theme" ? entry.id : entry.item.id;
                const kind: SearchItemKind | "action" =
                  entry.type === "theme" ? "action" : entry.item.kind;
                const title = entry.type === "theme" ? entry.title : entry.item.title;
                const subtitle =
                  entry.type === "theme" ? entry.subtitle : entry.item.subtitle;
                const meta = entry.type === "link" ? entry.item.meta : undefined;

                return (
                  <button
                    key={id}
                    id={`palette-item-${id}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => executeEntry(entry)}
                    className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      isSelected ? "bg-surface-low text-ink" : "text-ink-secondary hover:bg-surface-low/60"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                        isSelected
                          ? "border-accent-border bg-accent-container text-accent"
                          : "border-outline-subtle bg-surface text-ink-muted"
                      }`}
                    >
                      <KindIcon kind={kind} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-medium text-ink">
                          {title}
                        </span>
                        <div className="flex shrink-0 items-center gap-2">
                          {meta && (
                            <span className="font-mono text-[11px] text-ink-muted">
                              {meta}
                            </span>
                          )}
                          <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-muted border border-outline-subtle">
                            {KIND_LABELS[kind]}
                          </span>
                        </div>
                      </div>
                      {subtitle && (
                        <p className="mt-0.5 line-clamp-1 text-xs text-ink-muted">
                          {subtitle}
                        </p>
                      )}
                    </div>
                    {isSelected && (
                      <ArrowRight
                        className="mt-2 size-3.5 shrink-0 text-accent"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })
            ) : (
              <div className="py-10 text-center text-sm text-ink-muted">
                No matching articles, projects, or papers for &ldquo;{query}&rdquo;.
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-outline-subtle bg-surface/80 px-4 py-2.5 text-[11px] text-ink-muted">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <kbd className="rounded border border-outline-subtle bg-surface-card px-1.5 py-0.5 font-mono text-[10px]">↑↓</kbd>
                <span>Navigate</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="rounded border border-outline-subtle bg-surface-card px-1.5 py-0.5 font-mono text-[10px]">↵</kbd>
                <span>Open</span>
              </span>
            </div>
            <span className="font-mono">{entries.length} results</span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
