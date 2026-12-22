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

const STATUS_LABELS: Record<ProjectStatus, string> = {
  active: "Active",
  maintained: "Maintained",
  archived: "Archived",
  wip: "In Progress",
};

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
    <article className="border-b border-gray-100 pb-10 last:border-0">
      <SmartLink
        href={href}
        className="group block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4"
      >
        {project.thumbnail && (
          <div className="relative aspect-video bg-gray-900 overflow-hidden rounded-lg mb-5">
            {/* No `interactive` here: the media is wrapped inside a SmartLink. */}
            <ProjectMedia
              title={project.title}
              src={project.thumbnail}
              mediaType={project.mediaType}
              className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
              sizes="(max-width: 800px) 100vw, 800px"
            />
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600 font-mono mb-3">
          <span className="inline-flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
            <time dateTime={project.date}>{project.date}</time>
          </span>
          {project.category && (
            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 font-sans text-xs font-medium text-stone-700">
              {CATEGORY_LABELS[project.category]}
            </span>
          )}
          {project.status && (
            <span className="rounded-full border border-stone-200 px-2.5 py-0.5 font-sans text-xs text-stone-600">
              {STATUS_LABELS[project.status]}
            </span>
          )}
        </div>
        <h2 className="text-2xl font-display font-bold text-gray-900 mb-3 group-hover:text-accent transition-colors">
          {project.title}
        </h2>
        <p className="text-gray-600 leading-relaxed mb-4">
          {project.description}
        </p>
        {project.tags && project.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {project.tags.map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </div>
        )}
        <span className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-stone-800 group-hover:text-accent transition-colors">
          Read details <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </SmartLink>

      {quickLinks.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-3">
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

  return (
    <div>
      {(categories.length > 1 || tags.length > 0) && (
        <div className="mb-10 space-y-4 border-b border-gray-100 pb-6">
          {categories.length > 1 && (
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                aria-pressed={selectedCategory === "all"}
                className={`rounded-full px-3.5 py-1.5 font-sans text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  selectedCategory === "all"
                    ? "bg-stone-900 text-white"
                    : "bg-stone-100 text-stone-700 hover:bg-stone-200"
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
                  className={`rounded-full px-3.5 py-1.5 font-sans text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    selectedCategory === category
                      ? "bg-stone-900 text-white"
                      : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                  }`}
                >
                  {CATEGORY_LABELS[category]}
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
                  className="rounded-full border border-stone-300 px-3 py-1 font-sans text-xs text-stone-600 hover:border-stone-500 hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
                  className={`rounded-full border px-3 py-1 font-sans text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    selectedTag === tag
                      ? "border-accent bg-orange-50 text-accent font-medium"
                      : "border-gray-200 bg-white text-gray-600 hover:border-gray-400"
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
