"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  BookOpen,
  Code,
  Database,
  ExternalLink,
  FileText,
  FolderOpen,
  Presentation,
  Terminal,
} from "lucide-react";
import type {
  MaterialCategory,
  MaterialFrontmatter,
} from "@/lib/content-schemas";
import { ActionLink } from "@/components/ui/ActionLink";
import { Tag } from "@/components/ui/Tag";

const CATEGORY_META: Record<
  MaterialCategory,
  { label: string; icon: ReactNode }
> = {
  notes: {
    label: "Notes",
    icon: <BookOpen className="size-4" aria-hidden="true" />,
  },
  slides: {
    label: "Slides",
    icon: <Presentation className="size-4" aria-hidden="true" />,
  },
  tutorial: {
    label: "Tutorial",
    icon: <Terminal className="size-4" aria-hidden="true" />,
  },
  dataset: {
    label: "Dataset",
    icon: <Database className="size-4" aria-hidden="true" />,
  },
  other: {
    label: "Resource",
    icon: <FolderOpen className="size-4" aria-hidden="true" />,
  },
};

function buildMaterialLinks(material: MaterialFrontmatter): {
  href: string;
  label: string;
  icon: ReactNode;
  primary?: boolean;
}[] {
  const links = material.links;
  if (!links) return [];
  const items: {
    href: string;
    label: string;
    icon: ReactNode;
    primary?: boolean;
  }[] = [];
  if (links.pdf) {
    items.push({
      href: links.pdf,
      label: "PDF",
      icon: <FileText size={14} aria-hidden="true" />,
      primary: true,
    });
  }
  if (links.slides) {
    items.push({
      href: links.slides,
      label: "Slides",
      icon: <Presentation size={14} aria-hidden="true" />,
      primary: !links.pdf,
    });
  }
  if (links.code) {
    items.push({
      href: links.code,
      label: "Code",
      icon: <Code size={14} aria-hidden="true" />,
    });
  }
  if (links.dataset) {
    items.push({
      href: links.dataset,
      label: "Dataset",
      icon: <Database size={14} aria-hidden="true" />,
    });
  }
  if (links.url) {
    items.push({
      href: links.url,
      label: "Link",
      icon: <ExternalLink size={14} aria-hidden="true" />,
    });
  }
  return items;
}

export function MaterialsSection({
  materials,
}: {
  materials: MaterialFrontmatter[];
}) {
  const [selectedCategory, setSelectedCategory] = useState<MaterialCategory | "all">("all");

  const categories = useMemo(() => {
    const present = new Set<MaterialCategory>();
    for (const item of materials) present.add(item.category);
    return Array.from(present);
  }, [materials]);

  const filtered = useMemo(() => {
    if (selectedCategory === "all") return materials;
    return materials.filter((item) => item.category === selectedCategory);
  }, [materials, selectedCategory]);

  if (materials.length === 0) {
    return null;
  }

  return (
    <section
      id="materials"
      className="mt-20 border-t border-outline-subtle pt-14 scroll-mt-28"
    >
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-accent">
            Open Resources
          </p>
          <h2 className="font-display text-3xl tracking-[-0.02em] text-ink">
            Academic Materials
          </h2>
          <p className="mt-2 text-ink-secondary">
            Lecture notes, slides, tutorials, and open datasets.
          </p>
        </div>

        {categories.length > 1 && (
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter academic materials"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              aria-pressed={selectedCategory === "all"}
              className={`min-h-9 rounded-full border px-3.5 py-1.5 font-sans text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
                selectedCategory === "all"
                  ? "border-brand bg-brand text-white"
                  : "border-outline-subtle bg-surface-card text-ink-secondary hover:border-outline-strong hover:bg-surface-low"
              }`}
            >
              All ({materials.length})
            </button>
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                aria-pressed={selectedCategory === category}
                className={`min-h-9 rounded-full border px-3.5 py-1.5 font-sans text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
                  selectedCategory === category
                    ? "border-brand bg-brand text-white"
                    : "border-outline-subtle bg-surface-card text-ink-secondary hover:border-outline-strong hover:bg-surface-low"
                }`}
              >
                {CATEGORY_META[category].label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {filtered.map((material) => {
          const links = buildMaterialLinks(material);
          const meta = CATEGORY_META[material.category];
          return (
            <article
              key={material.id}
              id={`material-${material.id}`}
              className="anchor-target scroll-mt-28 flex flex-col justify-between rounded-2xl border border-outline-subtle bg-surface-card p-6 transition-all duration-200 hover:border-outline-strong hover:shadow-[0_12px_30px_-22px_rgba(21,54,53,0.4)]"
            >
              <div>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-container text-on-brand-container">
                      {meta.icon}
                    </span>
                    <span className="font-sans text-xs font-medium text-on-brand-container">
                      {meta.label}
                    </span>
                  </div>
                  <time
                    dateTime={material.date}
                    className="font-mono text-xs text-ink-muted"
                  >
                    {material.date}
                  </time>
                </div>

                <h3 className="font-display text-[1.4rem] leading-snug tracking-[-0.015em] text-ink">
                  {material.title}
                </h3>

                {material.venue && (
                  <p className="mt-1.5 font-sans text-xs italic text-ink-muted">
                    {material.venue}
                  </p>
                )}

                <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-secondary">
                  {material.description}
                </p>

                {material.tags && material.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {material.tags.map((tag) => (
                      <Tag key={tag}>{tag}</Tag>
                    ))}
                  </div>
                )}
              </div>

              {links.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2 border-t border-outline-subtle/70 pt-4">
                  {links.map(({ href, label, icon, primary }) => (
                    <ActionLink
                      key={`${label}-${href}`}
                      href={href}
                      icon={icon}
                      variant={primary ? "primary" : "default"}
                    >
                      <span>{label}</span>
                    </ActionLink>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
