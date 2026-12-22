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
import type {
  ProjectCategory,
  ProjectFrontmatter,
  ProjectStatus,
} from "@/lib/content-schemas";
import { articleProse } from "@/components/mdx/MDXComponents";
import { ActionLink } from "@/components/ui/ActionLink";
import { SmartLink } from "@/components/ui/SmartLink";
import { Tag } from "@/components/ui/Tag";
import { ProjectMedia } from "@/components/projects/ProjectMedia";

interface ProjectDetailViewProps {
  project: ProjectFrontmatter;
  content: ReactNode | null;
}

interface ProjectActionLink {
  href: string;
  label: string;
  icon: ReactNode;
}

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
        <header className="max-w-4xl mx-auto px-6 lg:px-8 mb-12">
          <SmartLink
            href="/projects/"
            className="inline-flex items-center gap-2 text-sm font-display font-medium text-gray-600 hover:text-accent transition-colors mb-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            All Projects
          </SmartLink>

          <div className="flex flex-wrap items-center gap-3 mb-6 text-sm text-gray-600 font-mono">
            <span className="inline-flex items-center gap-2">
              <Calendar className="w-4 h-4" aria-hidden="true" />
              <time dateTime={project.date} className="whitespace-nowrap">{project.date}</time>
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
            {project.tags && project.tags.length > 0 && (
              <>
                <span className="w-1 h-1 rounded-full bg-gray-200" />
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <Tag key={tag}>{tag}</Tag>
                  ))}
                </div>
              </>
            )}
          </div>

          <h1 className="font-display text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            {project.title}
          </h1>

          <p className="text-xl text-gray-600 leading-relaxed">
            {project.description}
          </p>
        </header>

        {project.thumbnail && (
          <div className="max-w-5xl mx-auto px-6 lg:px-8 mb-16">
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-gray-900">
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

        <div className="max-w-3xl mx-auto px-6 lg:px-8">
          {content !== null && content !== undefined ? (
            <div className={articleProse}>{content}</div>
          ) : (
            <p className="text-gray-600 leading-relaxed text-lg">
              {project.description}
            </p>
          )}
        </div>

        {actionLinks.length > 0 && (
          <footer className="max-w-3xl mx-auto px-6 lg:px-8 mt-16 pt-12 border-t border-gray-100">
            <div className="flex flex-wrap gap-4">
              {actionLinks.map(({ href, label, icon }) => (
                <ActionLink key={`${label}-${href}`} href={href} icon={icon}>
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
