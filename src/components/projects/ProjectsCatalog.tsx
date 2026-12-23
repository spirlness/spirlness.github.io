"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Code,
  Database,
  ExternalLink,
  FileText,
  FolderGit2,
  PlayCircle,
  Presentation,
  Search,
  X,
} from "lucide-react";
import type {
  ProjectCategory,
  ProjectFrontmatter,
} from "@/lib/content-schemas";
import { ActionLink } from "@/components/ui/ActionLink";
import { EmptyState } from "@/components/ui/EmptyState";
import { SmartLink } from "@/components/ui/SmartLink";
import { Tag } from "@/components/ui/Tag";
import { ProjectMedia } from "@/components/projects/ProjectMedia";
import {
  PROJECT_CATEGORY_LABELS,
  ProjectStatusBadge,
} from "@/components/projects/ProjectStatusBadge";

function buildQuickLinks(project: ProjectFrontmatter): {
  href: string;
  label: string;
  icon: ReactNode;
}[] {
  const links = project.links;
  if (!links) return [];
  const items: { href: string; label: string; icon: ReactNode }[] = [];
  if (links.code) {
    items.push({ href: links.code, label: "Code", icon: <Code className="w-3.5 h-3.5" aria-hidden="true" /> });
  }
  if (links.docs) {
    items.push({ href: links.docs, label: "Docs", icon: <BookOpen className="w-3.5 h-3.5" aria-hidden="true" /> });
  }
  if (links.demo) {
    items.push({ href: links.demo, label: "Demo", icon: <PlayCircle className="w-3.5 h-3.5" aria-hidden="true" /> });
  }
  if (links.paper) {
    items.push({ href: links.paper, label: "Paper", icon: <FileText className="w-3.5 h-3.5" aria-hidden="true" /> });
  }
  if (links.dataset) {
    items.push({ href: links.dataset, label: "Dataset", icon: <Database className="w-3.5 h-3.5" aria-hidden="true" /> });
  }
  if (links.slides) {
    items.push({ href: links.slides, label: "Slides", icon: <Presentation className="w-3.5 h-3.5" aria-hidden="true" /> });
  }
  if (links.project) {
    items.push({ href: links.project, label: "Project Page", icon: <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" /> });
  }
  return items;
}

function ProjectCard({ project }: { project: ProjectFrontmatter }) {
  const href = `/projects/${project.id}/`;
  const quickLinks = buildQuickLinks(project);

  return (
    <article className="border-b border-border-subtle pb-10 last:border-0">
      <SmartLink
        href={href}
        className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg"
      >
        {project.thumbnail ? (
          <div className="relative aspect-video bg-[#153635] overflow-hidden rounded-xl mb-5 border border-border-subtle">
            {/* No `interactive` here: the media is wrapped inside a SmartLink. */}
            <ProjectMedia
              title={project.title}
              src={project.thumbnail}
              mediaType={project.mediaType}
              className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
              sizes="(max-width: 800px) 100vw, 800px"
            />
          </div>
        ) : (
          <div className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-border bg-surface-muted/70 px-5 py-4 transition-colors group-hover:border-accent-border">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-pine text-white">
                <FolderGit2 className="size-4" aria-hidden="true" />
              </span>
              <span className="truncate font-mono text-xs text-ink-secondary">
                {project.id}
              </span>
            </div>
            {project.featured && (
              <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-sans text-[11px] font-medium text-accent">
                Featured
              </span>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5 text-xs text-ink-muted font-mono mb-3">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
            <time dateTime={project.date}>{project.date}</time>
          </span>
          {project.category && (
            <span className="rounded-full bg-surface-muted px-2.5 py-0.5 font-sans text-xs font-medium text-ink-secondary">
              {PROJECT_CATEGORY_LABELS[project.category]}
            </span>
          )}
          {project.status && <ProjectStatusBadge status={project.status} />}
          {project.featured && project.thumbnail && (
            <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-sans text-xs font-medium text-accent">
              Featured
            </span>
          )}
        </div>

        <h2 className="text-[1.75rem] leading-snug font-display font-normal tracking-[-0.015em] text-ink mb-2.5 group-hover:text-accent transition-colors">
          {project.title}
        </h2>
        <p className="text-ink-secondary leading-relaxed mb-4">
          {project.description}
        </p>
        {project.tags && project.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {project.tags.map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </div>
        )}
        <span className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-ink group-hover:text-accent transition-colors">
          Read details <ArrowRight className="w-4 h-4 text-accent transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </span>
      </SmartLink>

      {quickLinks.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-4">
          {quickLinks.map(({ href: linkHref, label, icon }) => (
            <ActionLink key={`${label}-${linkHref}`} href={linkHref} icon={icon}>
              <span>{label}</span>
            </ActionLink>
          ))}
        </div>
      )}
    </article>
  );
}

export function ProjectsCatalog({
  projects,
}: {
  projects: ProjectFrontmatter[];
}) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory | "all">("all");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const categories = useMemo(() => {
    const present = new Set<ProjectCategory>();
    for (const project of projects) {
      if (project.category) present.add(project.category);
    }
    return Array.from(present);
  }, [projects]);

  const tags = useMemo(() => {
    const present = new Set<string>();
    for (const project of projects) {
      for (const tag of project.tags ?? []) present.add(tag);
    }
    return Array.from(present).sort((a, b) => a.localeCompare(b));
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return projects.filter((project) => {
      if (selectedCategory !== "all" && project.category !== selectedCategory) {
        return false;
      }
      if (selectedTag && !(project.tags ?? []).includes(selectedTag)) {
        return false;
      }
      if (!normalized) return true;
      const haystack = `${project.title} ${project.description} ${(project.tags ?? []).join(" ")} ${project.id}`.toLowerCase();
      return normalized.split(/\s+/).every((token) => haystack.includes(token));
    });
  }, [projects, query, selectedCategory, selectedTag]);

  if (projects.length === 0) {
    return <EmptyState>No projects found yet. Check back soon!</EmptyState>;
  }

  return (
    <div>
      {(categories.length > 1 || tags.length > 0 || projects.length > 1) && (
        <div className="mb-10 space-y-4 border-b border-border pb-6 font-sans">
          {projects.length > 1 && (
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Filter projects by name, description, or stack…"
                aria-label="Filter projects"
                className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-10 text-sm text-ink placeholder:text-ink-muted transition-colors focus:border-accent-border focus:outline-none focus:ring-2 focus:ring-accent/30"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear project filter"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-muted hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {categories.length > 1 && (
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                aria-pressed={selectedCategory === "all"}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  selectedCategory === "all"
                    ? "bg-pine text-white"
                    : "bg-surface-muted text-ink-secondary hover:bg-surface-hover hover:text-ink"
                }`}
              >
                All ({projects.length})
              </button>
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={selectedCategory === category}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    selectedCategory === category
                      ? "bg-pine text-white"
                      : "bg-surface-muted text-ink-secondary hover:bg-surface-hover hover:text-ink"
                  }`}
                >
                  {PROJECT_CATEGORY_LABELS[category]}
                </button>
              ))}
            </div>
          )}

          {tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by tag">
              {selectedTag && (
                <button
                  type="button"
                  onClick={() => setSelectedTag(null)}
                  className="rounded-full border border-border px-3 py-1 text-xs text-ink-muted hover:border-accent-border hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  Clear tag
                </button>
              )}
              {tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag((current) => (current === tag ? null : tag))}
                  aria-pressed={selectedTag === tag}
                  className={`rounded-full border px-3 py-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    selectedTag === tag
                      ? "border-accent bg-accent-soft text-accent font-medium"
                      : "border-border bg-surface text-ink-secondary hover:border-accent-border hover:text-ink"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {filteredProjects.length > 0 ? (
        <div className="space-y-12">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <EmptyState>
          No projects match the selected filter.
        </EmptyState>
      )}
    </div>
  );
}
