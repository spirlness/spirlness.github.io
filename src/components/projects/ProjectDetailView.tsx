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
        <header className="max-w-4xl mx-auto px-5 sm:px-8 mb-12">
          <SmartLink
            href="/projects/"
            className="inline-flex items-center gap-2 text-sm font-sans font-medium text-ink-muted hover:text-accent transition-colors mb-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg rounded"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            All Projects
          </SmartLink>

          <div className="flex flex-wrap items-center gap-2.5 mb-5 text-xs text-ink-muted font-mono">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4" aria-hidden="true" />
              <time dateTime={project.date} className="whitespace-nowrap">{project.date}</time>
            </span>
            {project.category && (
              <span className="rounded-full bg-surface-muted px-2.5 py-0.5 font-sans text-xs font-medium text-ink-secondary">
                {PROJECT_CATEGORY_LABELS[project.category]}
              </span>
            )}
            {project.status && <ProjectStatusBadge status={project.status} />}
            {project.tags && project.tags.length > 0 && (
              <>
                <span className="size-1 rounded-full bg-border" aria-hidden="true" />
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <Tag key={tag}>{tag}</Tag>
                  ))}
                </div>
              </>
            )}
          </div>

          <h1 className="font-display font-normal tracking-[-0.025em] leading-[1.08] text-4xl md:text-5xl text-ink mb-5">
            {project.title}
          </h1>

          <p className="text-lg sm:text-xl text-ink-secondary leading-relaxed">
            {project.description}
          </p>

          {actionLinks.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-3 font-sans">
              {actionLinks.map(({ href, label, icon }, index) => (
                <SmartLink
                  key={`header-${label}-${href}`}
                  href={href}
                  className={
                    index === 0
                      ? "inline-flex min-h-11 items-center gap-2 rounded-full bg-pine px-5 text-sm font-medium text-white transition-colors hover:bg-pine-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                      : "inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-surface px-5 text-sm font-medium text-ink transition-colors hover:border-accent-border hover:bg-surface-muted hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                  }
                >
                  {icon}
                  <span>{label}</span>
                </SmartLink>
              ))}
            </div>
          )}
        </header>

        {project.thumbnail && (
          <div className="max-w-5xl mx-auto px-5 sm:px-8 mb-14">
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-[#153635] border border-border-subtle">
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

        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          {content !== null && content !== undefined ? (
            <div className={articleProse}>{content}</div>
          ) : (
            <p className="text-ink-secondary leading-relaxed text-lg">
              {project.description}
            </p>
          )}
        </div>

        {actionLinks.length > 0 && (
          <footer className="max-w-3xl mx-auto px-5 sm:px-8 mt-16 pt-10 border-t border-border">
            <div className="flex flex-wrap gap-4">
              {actionLinks.map(({ href, label, icon }) => (
                <ActionLink key={`footer-${label}-${href}`} href={href} icon={icon}>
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
