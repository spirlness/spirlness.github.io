"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  Code,
  Database,
  ExternalLink,
  FileText,
  Presentation,
} from "lucide-react";
import type {
  MaterialCategory,
  MaterialFrontmatter,
} from "@/lib/content-schemas";
import { ActionLink } from "@/components/ui/ActionLink";
import { Tag } from "@/components/ui/Tag";

const CATEGORY_LABELS: Record<MaterialCategory, string> = {
  notes: "Notes",
  slides: "Slides",
  tutorial: "Tutorial",
  dataset: "Dataset",
  other: "Resource",
};

function buildMaterialLinks(material: MaterialFrontmatter): {
  href: string;
  label: string;
  icon: ReactNode;
}[] {
  const links = material.links;
  if (!links) return [];
  const items: { href: string; label: string; icon: ReactNode }[] = [];
  if (links.pdf) {
    items.push({ href: links.pdf, label: "PDF", icon: <FileText size={14} aria-hidden="true" /> });
  }
  if (links.slides) {
    items.push({ href: links.slides, label: "Slides", icon: <Presentation size={14} aria-hidden="true" /> });
  }
  if (links.code) {
    items.push({ href: links.code, label: "Code", icon: <Code size={14} aria-hidden="true" /> });
  }
  if (links.dataset) {
    items.push({ href: links.dataset, label: "Dataset", icon: <Database size={14} aria-hidden="true" /> });
  }
  if (links.url) {
    items.push({ href: links.url, label: "Link", icon: <ExternalLink size={14} aria-hidden="true" /> });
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
    <section id="materials" className="mt-16 pt-12 border-t border-border scroll-mt-24">
      <div className="mb-8">
        <h2 className="text-3xl font-display font-normal tracking-[-0.015em] text-ink mb-2">
          Academic Materials
        </h2>
        <p className="text-ink-secondary">
          Lecture notes, slides, tutorials, and open datasets.
        </p>
      </div>

      {categories.length > 1 && (
        <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter academic materials">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            aria-pressed={selectedCategory === "all"}
            className={`rounded-full px-3.5 py-1.5 font-sans text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              selectedCategory === "all"
                ? "bg-pine text-white"
                : "bg-surface-muted text-ink-secondary hover:bg-surface-hover hover:text-ink"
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
              className={`rounded-full px-3.5 py-1.5 font-sans text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                selectedCategory === category
                  ? "bg-pine text-white"
                  : "bg-surface-muted text-ink-secondary hover:bg-surface-hover hover:text-ink"
              }`}
            >
              {CATEGORY_LABELS[category]}
            </button>
          ))}
        </div>
      )}

      <div className="divide-y divide-border-subtle">
        {filtered.map((material) => {
          const links = buildMaterialLinks(material);
          return (
            <article
              key={material.id}
              id={`material-${material.id}`}
              className="anchor-target scroll-mt-28 rounded-xl px-3 -mx-3 py-6 first:pt-2 last:pb-0 transition-colors"
            >
              <div className="flex flex-wrap items-center gap-3 mb-2 text-xs font-mono text-ink-muted">
                <time dateTime={material.date}>{material.date}</time>
                <span className="rounded-full bg-surface-muted px-2.5 py-0.5 font-sans font-medium text-ink-secondary">
                  {CATEGORY_LABELS[material.category]}
                </span>
                {material.venue && (
                  <span className="font-sans text-ink-muted italic">
                    {material.venue}
                  </span>
                )}
              </div>
              <h3 className="text-[1.35rem] font-display font-normal text-ink mb-2 leading-snug">
                {material.title}
              </h3>
              <p className="text-ink-secondary leading-relaxed mb-3">
                {material.description}
              </p>
              {material.tags && material.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {material.tags.map((tag) => (
                    <Tag key={tag}>{tag}</Tag>
                  ))}
                </div>
              )}
              {links.length > 0 && (
                <div className="flex flex-wrap gap-4">
                  {links.map(({ href, label, icon }) => (
                    <ActionLink key={`${label}-${href}`} href={href} icon={icon}>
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
