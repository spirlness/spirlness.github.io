import type { ReactNode } from "react";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Code,
  Database,
  ExternalLink,
  FileText,
  PlayCircle,
  Presentation,
} from "lucide-react";
import type { ProjectFrontmatter } from "@/lib/content-schemas";
import { articleProse } from "@/components/mdx/MDXComponents";
import { ActionLink } from "@/components/ui/ActionLink";
import { SmartLink } from "@/components/ui/SmartLink";
import { Tag } from "@/components/ui/Tag";
import { ProjectMedia } from "@/components/projects/ProjectMedia";
import {
  PROJECT_CATEGORY_LABELS,
  ProjectStatusBadge,
} from "@/components/projects/ProjectStatusBadge";

interface ProjectDetailViewProps {
  project: ProjectFrontmatter;
  content: ReactNode | null;
}

interface ProjectActionLink {
  href: string;
  label: string;
  icon: ReactNode;
  primary?: boolean;
}

export function ProjectDetailView({
  project,
  content,
}: ProjectDetailViewProps) {
  const actionLinks: ProjectActionLink[] = [
    ...(project.links?.code
      ? [{
          href: project.links.code,
          label: "Code",
          icon: <Code className="w-4 h-4" aria-hidden="true" />,
          primary: true,
        }]
      : []),
    ...(project.links?.docs
      ? [{
          href: project.links.docs,
          label: "Docs",
          icon: <BookOpen className="w-4 h-4" aria-hidden="true" />,
        }]
      : []),
    ...(project.links?.demo
      ? [{
          href: project.links.demo,
          label: "Demo",
          icon: <PlayCircle className="w-4 h-4" aria-hidden="true" />,
        }]
      : []),
    ...(project.links?.paper
      ? [{
          href: project.links.paper,
          label: "Paper",
          icon: <FileText className="w-4 h-4" aria-hidden="true" />,
        }]
      : []),
    ...(project.links?.dataset
      ? [{
          href: project.links.dataset,
          label: "Dataset",
          icon: <Database className="w-4 h-4" aria-hidden="true" />,
        }]
      : []),
    ...(project.links?.slides
      ? [{
          href: project.links.slides,
          label: "Slides",
          icon: <Presentation className="w-4 h-4" aria-hidden="true" />,
        }]
      : []),
    ...(project.links?.project
      ? [{
          href: project.links.project,
          label: "Project Page",
          icon: <ExternalLink className="w-4 h-4" aria-hidden="true" />,
        }]
      : []),
  ];

  return (
    <main id="main-content" tabIndex={-1} className="py-10 sm:py-16">
      <article>
        <header className="mx-auto max-w-4xl px-5 sm:px-8 mb-12">
          <SmartLink
            href="/projects/"
            className="mb-8 inline-flex min-h-9 items-center gap-2 rounded-full border border-outline-subtle bg-surface-card px-3.5 py-1.5 font-sans text-xs font-medium text-ink-secondary transition-colors hover:border-outline-strong hover:bg-surface-low hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            All Projects
          </SmartLink>

          <div className="mb-5 flex flex-wrap items-center gap-2.5 font-mono text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <time dateTime={project.date} className="whitespace-nowrap">
                {project.date}
              </time>
            </span>
            {project.category && (
              <span className="rounded-full bg-brand-container px-2.5 py-0.5 font-sans text-xs font-medium text-on-brand-container">
                {PROJECT_CATEGORY_LABELS[project.category]}
              </span>
            )}
            {project.status && <ProjectStatusBadge status={project.status} />}
            {project.tags && project.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {project.tags.map((tag) => (
                  <Tag key={tag}>{tag}</Tag>
                ))}
              </div>
            )}
          </div>

          <h1 className="font-display text-4xl leading-[1.08] tracking-[-0.025em] text-ink md:text-5xl mb-5">
            {project.title}
          </h1>

          <p className="text-lg sm:text-xl text-ink-secondary leading-relaxed max-w-3xl">
            {project.description}
          </p>

          {actionLinks.length > 0 && (
            <div className="mt-7 flex flex-wrap gap-2.5">
              {actionLinks.map(({ href, label, icon, primary }) => (
                <ActionLink
                  key={`top-${label}-${href}`}
                  href={href}
                  icon={icon}
                  variant={primary ? "primary" : "default"}
                >
                  {label}
                </ActionLink>
              ))}
            </div>
          )}
        </header>

        {project.thumbnail && (
          <div className="mx-auto max-w-5xl px-5 sm:px-8 mb-14">
            <div className="relative aspect-video overflow-hidden rounded-2xl border border-outline-subtle bg-[#153635]">
              <ProjectMedia
                title={project.title}
                src={project.thumbnail}
                mediaType={project.mediaType}
                interactive
                sizes="(max-width: 1024px) 100vw, 90vw"
                priority
              />
            </div>
          </div>
        )}

        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          {content !== null && content !== undefined ? (
            <div className={articleProse}>{content}</div>
          ) : (
            <p className="text-ink-secondary leading-relaxed text-lg">
              {project.description}
            </p>
          )}
        </div>

        {actionLinks.length > 0 && (
          <footer className="mx-auto max-w-3xl px-5 sm:px-8 mt-14 pt-10 border-t border-outline-subtle">
            <p className="mb-4 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Resources
            </p>
            <div className="flex flex-wrap gap-2.5">
              {actionLinks.map(({ href, label, icon, primary }) => (
                <ActionLink
                  key={`${label}-${href}`}
                  href={href}
                  icon={icon}
                  variant={primary ? "primary" : "default"}
                >
                  {label}
                </ActionLink>
              ))}
            </div>
          </footer>
        )}
      </article>
    </main>
  );
}
