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
  PlayCircle,
  Presentation,
  Sparkles,
  Terminal,
} from "lucide-react";
import type {
  ProjectCategory,
  ProjectFrontmatter,
  ProjectStatus,
} from "@/lib/content-schemas";
import { ActionLink } from "@/components/ui/ActionLink";
import { EmptyState } from "@/components/ui/EmptyState";
import { SmartLink } from "@/components/ui/SmartLink";
import { Tag } from "@/components/ui/Tag";
import { ProjectMedia } from "@/components/projects/ProjectMedia";

const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  "open-source": "Open Source",
  research: "Research",
  tool: "Tool",
  dataset: "Dataset",
};

const STATUS_META: Record<
  ProjectStatus,
  { label: string; dotClass: string }
> = {
  active: { label: "Active", dotClass: "bg-emerald-500" },
  maintained: { label: "Maintained", dotClass: "bg-teal-600" },
  wip: { label: "In Progress", dotClass: "bg-amber-500" },
  archived: { label: "Archived", dotClass: "bg-stone-400" },
};

function buildQuickLinks(project: ProjectFrontmatter): {
  href: string;
  label: string;
  icon: ReactNode;
  primary?: boolean;
}[] {
  const links = project.links;
  if (!links) return [];
  const items: {
    href: string;
    label: string;
    icon: ReactNode;
    primary?: boolean;
  }[] = [];
  if (links.code) {
    items.push({
      href: links.code,
      label: "Code",
      icon: <Code className="w-3.5 h-3.5" aria-hidden="true" />,
      primary: true,
    });
  }
  if (links.docs) {
    items.push({
      href: links.docs,
      label: "Docs",
      icon: <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />,
    });
  }
  if (links.demo) {
    items.push({
      href: links.demo,
      label: "Demo",
      icon: <PlayCircle className="w-3.5 h-3.5" aria-hidden="true" />,
    });
  }
  if (links.paper) {
    items.push({
      href: links.paper,
      label: "Paper",
      icon: <FileText className="w-3.5 h-3.5" aria-hidden="true" />,
    });
  }
  if (links.dataset) {
    items.push({
      href: links.dataset,
      label: "Dataset",
      icon: <Database className="w-3.5 h-3.5" aria-hidden="true" />,
    });
  }
  if (links.slides) {
    items.push({
      href: links.slides,
      label: "Slides",
      icon: <Presentation className="w-3.5 h-3.5" aria-hidden="true" />,
    });
  }
  if (links.project) {
    items.push({
      href: links.project,
      label: "Project Page",
      icon: <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />,
    });
  }
  return items;
}

function RepositoryBanner({ project }: { project: ProjectFrontmatter }) {
  const statusInfo = project.status ? STATUS_META[project.status] : null;
  return (
    <div className="relative overflow-hidden border-b border-outline-subtle/80 bg-brand px-6 py-6 text-white">
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-15"
      >
        <defs>
          <pattern
            id={`repo-grid-${project.id}`}
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="#c2d6cc"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#repo-grid-${project.id})`} />
      </svg>
      <div className="relative flex items-center justify-between gap-3 font-sans text-xs">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 font-medium text-white/90">
          <Terminal className="size-3.5 text-[#e6b197]" aria-hidden="true" />
          {project.category ? CATEGORY_LABELS[project.category] : "Repository"}
        </span>
        {statusInfo && (
          <span className="inline-flex items-center gap-1.5 text-white/80">
            <span
              className={`size-2 rounded-full ${statusInfo.dotClass}`}
              aria-hidden="true"
            />
            {statusInfo.label}
          </span>
        )}
      </div>
      <p className="relative mt-4 font-mono text-xs text-white/65">
        {project.id}
      </p>
    </div>
  );
}

function ProjectCard({
  project,
  spotlight = false,
}: {
  project: ProjectFrontmatter;
  spotlight?: boolean;
}) {
  const href = `/projects/${project.id}/`;
  const quickLinks = buildQuickLinks(project);
  const statusInfo = project.status ? STATUS_META[project.status] : null;

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-2xl border border-outline-subtle bg-surface-card transition-all duration-200 hover:border-outline-strong hover:shadow-[0_14px_34px_-24px_rgba(21,54,53,0.45)] ${
        spotlight ? "md:col-span-2 lg:grid lg:grid-cols-[1.12fr_1fr]" : ""
      }`}
    >
      {project.thumbnail ? (
        <SmartLink
          href={href}
          aria-label={`View ${project.title}`}
          className={`group relative block overflow-hidden bg-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 ${
            spotlight
              ? "aspect-[16/10] lg:aspect-auto lg:h-full lg:border-r lg:border-outline-subtle/70"
              : "aspect-[16/10] border-b border-outline-subtle/70"
          }`}
        >
          <ProjectMedia
            title={project.title}
            src={project.thumbnail}
            mediaType={project.mediaType}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            sizes={
              spotlight
                ? "(max-width: 1024px) 100vw, 620px"
                : "(max-width: 768px) 100vw, 560px"
            }
          />
          {project.featured && (
            <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-brand/90 px-2.5 py-1 font-sans text-[11px] font-medium text-white backdrop-blur-sm">
              <Sparkles className="size-3 text-[#e6b197]" aria-hidden="true" />
              Featured
            </span>
          )}
        </SmartLink>
      ) : (
        <div className={spotlight ? "lg:border-r lg:border-outline-subtle/70" : ""}>
          <RepositoryBanner project={project} />
        </div>
      )}

      <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
        <SmartLink
          href={href}
          className="group block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4"
        >
          <div className="mb-3 flex flex-wrap items-center gap-2 font-sans text-xs text-stone-500">
            <span className="inline-flex items-center gap-1.5 font-mono">
              <Calendar className="size-3.5" aria-hidden="true" />
              <time dateTime={project.date}>{project.date}</time>
            </span>
            {project.category && (
              <span className="rounded-full bg-brand-container/75 px-2.5 py-0.5 font-medium text-on-brand-container">
                {CATEGORY_LABELS[project.category]}
              </span>
            )}
            {statusInfo && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-outline-subtle bg-surface-low px-2.5 py-0.5 text-stone-600">
                <span
                  className={`size-1.5 rounded-full ${statusInfo.dotClass}`}
                  aria-hidden="true"
                />
                {statusInfo.label}
              </span>
            )}
          </div>

          <h2 className="font-display text-[1.65rem] leading-[1.18] tracking-[-0.015em] text-stone-950 transition-colors group-hover:text-accent">
            {project.title}
          </h2>

          <p className="mt-3 text-[0.975rem] leading-relaxed text-stone-600">
            {project.description}
          </p>

          {project.tags && project.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {project.tags.map((tag) => (
                <Tag key={tag}>{tag}</Tag>
              ))}
            </div>
          )}

          <span className="mt-5 inline-flex items-center gap-1.5 font-sans text-sm font-medium text-brand transition-colors group-hover:text-accent">
            Read details
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
        </SmartLink>

        {quickLinks.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2 border-t border-outline-subtle/70 pt-4">
            {quickLinks.map(({ href: linkHref, label, icon, primary }) => (
              <ActionLink
                key={`${label}-${linkHref}`}
                href={linkHref}
                icon={icon}
                variant={primary ? "primary" : "default"}
              >
                <span>{label}</span>
              </ActionLink>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export function ProjectsCatalog({
  projects,
}: {
  projects: ProjectFrontmatter[];
}) {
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
    return projects.filter((project) => {
      if (selectedCategory !== "all" && project.category !== selectedCategory) {
        return false;
      }
      if (selectedTag && !(project.tags ?? []).includes(selectedTag)) {
        return false;
      }
      return true;
    });
  }, [projects, selectedCategory, selectedTag]);

  if (projects.length === 0) {
    return <EmptyState>No projects found yet. Check back soon!</EmptyState>;
  }

  const useLeadSpotlight =
    selectedCategory === "all" &&
    selectedTag === null &&
    filteredProjects.length >= 3 &&
    filteredProjects.length % 2 === 1 &&
    Boolean(filteredProjects[0]?.featured);

  return (
    <div>
      {(categories.length > 1 || tags.length > 0) && (
        <div className="mb-10 rounded-2xl border border-outline-subtle bg-surface-card p-4 sm:p-5 space-y-3.5">
          {categories.length > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Filter by category"
              >
                <button
                  type="button"
                  onClick={() => setSelectedCategory("all")}
                  aria-pressed={selectedCategory === "all"}
                  className={`min-h-9 rounded-full border px-4 py-1.5 font-sans text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
                    selectedCategory === "all"
                      ? "border-brand bg-brand text-white"
                      : "border-outline-subtle bg-surface-low text-stone-700 hover:border-outline-strong hover:bg-surface-tonal"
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
                    className={`min-h-9 rounded-full border px-4 py-1.5 font-sans text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
                      selectedCategory === category
                        ? "border-brand bg-brand text-white"
                        : "border-outline-subtle bg-surface-low text-stone-700 hover:border-outline-strong hover:bg-surface-tonal"
                    }`}
                  >
                    {CATEGORY_LABELS[category]}
                  </button>
                ))}
              </div>
              <span className="font-mono text-xs text-stone-500">
                {filteredProjects.length} / {projects.length} shown
              </span>
            </div>
          )}

          {tags.length > 0 && (
            <div
              className="flex flex-wrap items-center gap-1.5 border-t border-outline-subtle/70 pt-3.5"
              role="group"
              aria-label="Filter by tag"
            >
              <span className="mr-1 font-sans text-xs font-medium text-stone-500">
                Topics:
              </span>
              {selectedTag && (
                <button
                  type="button"
                  onClick={() => setSelectedTag(null)}
                  className="rounded-full border border-outline-strong bg-surface-low px-3 py-1 font-sans text-xs font-medium text-stone-700 transition-colors hover:bg-surface-tonal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  Clear tag
                </button>
              )}
              {tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() =>
                    setSelectedTag((current) => (current === tag ? null : tag))
                  }
                  aria-pressed={selectedTag === tag}
                  className={`rounded-full border px-3 py-1 font-sans text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    selectedTag === tag
                      ? "border-accent/40 bg-accent-container font-medium text-accent"
                      : "border-outline-subtle bg-surface-card text-stone-600 hover:border-outline-strong hover:text-stone-900"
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
        <div className="grid gap-6 md:grid-cols-2">
          {filteredProjects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              spotlight={useLeadSpotlight && index === 0}
            />
          ))}
        </div>
      ) : (
        <EmptyState>No projects match the selected filter.</EmptyState>
      )}
    </div>
  );
}
