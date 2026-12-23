import type { Metadata } from "next";
import { ArrowDown, ArrowRight, BookOpen, FolderGit2 } from "lucide-react";
import { siteProfile } from "@/content/site";
import { getAllUpdates, UpdateIcon } from "@/lib/updates";
import { updateIconClassName, updateIconComponents } from "@/lib/update-icons";
import { isExternalHref, isSafeHref } from "@/lib/links";
import { JsonLd } from "@/components/meta/JsonLd";
import { buildPageMetadata } from "@/lib/metadata";
import { SmartLink } from "@/components/ui/SmartLink";
import { Tag } from "@/components/ui/Tag";
import { getAllProjects, projectHref } from "@/lib/projects";
import { ProjectMedia } from "@/components/projects/ProjectMedia";
import {
  PROJECT_CATEGORY_LABELS,
  ProjectStatusBadge,
} from "@/components/projects/ProjectStatusBadge";
import { getAllPublications } from "@/lib/bibtex";
import { getPublicationLinks } from "@/lib/publication-links";
import { getAllPostFrontmatter, getPostReadingMinutes, postHref } from "@/lib/posts";
import { ResearchMap } from "@/components/home/ResearchMap";

function UpdateTimelineIcon({ icon }: { icon: UpdateIcon }) {
  const Icon = updateIconComponents[icon];
  return <Icon className={updateIconClassName[icon]} />;
}

function SectionHeading({ title, href }: { title: string; href?: string }) {
  return (
    <div className="mb-8 flex items-baseline justify-between gap-4 border-b border-outline-subtle pb-4 font-sans">
      <h2 className="text-xl font-medium tracking-tight text-ink">{title}</h2>
      {href && (
        <SmartLink
          href={href}
          className="group inline-flex shrink-0 items-center gap-2 text-sm font-medium text-accent hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-surface rounded-sm"
        >
          View all{" "}
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </SmartLink>
      )}
    </div>
  );
}

export const metadata: Metadata = buildPageMetadata({
  title: siteProfile.title,
  description: siteProfile.description,
  path: "/",
});

export default function Home() {
  const updates = getAllUpdates();
  const projects = getAllProjects()
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
    .slice(0, 3);
  const publications = getAllPublications().slice(0, 3);
  const posts = getAllPostFrontmatter().slice(0, 3);

  return (
    <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: siteProfile.name,
          url: siteProfile.url,
          jobTitle: siteProfile.authorRole,
          description: siteProfile.researchSummary,
          sameAs: siteProfile.links.map((l) => l.href),
        }}
      />
      <main id="main-content" tabIndex={-1}>
        <section className="grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.03fr_0.97fr] lg:gap-16 lg:py-24">
          <div>
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-outline-subtle bg-surface-card px-3.5 py-1.5 font-sans text-xs font-medium text-ink-secondary">
              <span className="text-accent">{siteProfile.name}</span>
              <span className="text-outline-strong" aria-hidden="true">
                /
              </span>
              <span>{siteProfile.authorRole}</span>
            </p>
            <h1 className="max-w-[12ch] font-display text-[3.2rem] leading-[1.04] tracking-[-0.025em] text-ink sm:text-[4.4rem] lg:text-[4.6rem]">
              {siteProfile.heroTitle.join(" ")}
            </h1>
            <p className="mt-7 max-w-xl text-[1.15rem] leading-[1.8] text-ink-secondary">
              {siteProfile.researchSummary}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3 font-sans">
              <SmartLink
                href="/projects/"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-medium text-white transition-colors hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-surface"
              >
                Explore my research{" "}
                <ArrowRight className="size-4" aria-hidden="true" />
              </SmartLink>
              <SmartLink
                href="/publications/"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-outline-strong/80 bg-surface-card px-6 text-sm font-medium text-ink transition-colors hover:border-brand/40 hover:bg-brand-container/60 hover:text-on-brand-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-surface"
              >
                <BookOpen className="size-4" aria-hidden="true" /> Read publications
              </SmartLink>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-outline-subtle pt-5 font-sans text-sm text-ink-muted">
              <span>Find me on</span>
              {siteProfile.links.map((link) => (
                <SmartLink
                  key={link.href}
                  href={link.href}
                  className="font-medium text-ink underline decoration-outline-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
                >
                  {link.label}
                </SmartLink>
              ))}
            </div>
          </div>
          <ResearchMap />
        </section>

        <div className="grid gap-3 rounded-2xl border border-outline-subtle bg-surface-card px-5 py-5 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-6 sm:px-7">
          <span className="inline-flex w-fit items-center rounded-full bg-accent-container px-3 py-1 font-sans text-xs font-medium text-on-accent-container">
            Current focus
          </span>
          <p className="max-w-3xl text-base leading-relaxed text-ink-secondary">
            {siteProfile.currentWork}
          </p>
          <a
            href="#featured-research"
            aria-label="Explore featured research"
            className="hidden size-10 items-center justify-center rounded-full border border-outline-subtle bg-surface-low text-ink-muted transition-colors hover:border-outline-strong hover:bg-brand-container/60 hover:text-on-brand-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:inline-flex"
          >
            <ArrowDown className="size-4" aria-hidden="true" />
          </a>
        </div>

        {projects.length > 0 && (
          <section id="featured-research" className="scroll-mt-28 py-16 sm:py-20">
            <SectionHeading title="Featured research" href="/projects/" />
            <div
              className={`grid gap-6 ${
                projects.length > 1 ? "md:grid-cols-2" : ""
              }`}
            >
              {projects.map((project, index) => (
                <article
                  key={project.id}
                  className="group min-w-0 overflow-hidden rounded-2xl border border-outline-subtle bg-surface-card transition-all duration-200 hover:border-outline-strong hover:shadow-[0_14px_34px_-24px_rgba(21,54,53,0.45)]"
                >
                  <SmartLink
                    href={projectHref(project.id)}
                    className="flex h-full flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                  >
                    {project.thumbnail ? (
                      <div className="relative aspect-[16/9] overflow-hidden border-b border-outline-subtle/70 bg-[#153635]">
                        <ProjectMedia
                          title={project.title}
                          src={project.thumbnail}
                          mediaType={project.mediaType}
                          priority={index === 0}
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          sizes="(max-width: 768px) calc(100vw - 40px), 530px"
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-[16/9] flex-col justify-between border-b border-outline-subtle/70 bg-[#153635] p-6 text-white">
                        <span className="flex size-10 items-center justify-center rounded-xl bg-white/10 text-[#e6b197]">
                          <FolderGit2 className="size-5" aria-hidden="true" />
                        </span>
                        <span className="font-mono text-xs text-white/70">{project.id}</span>
                      </div>
                    )}
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-sans text-xs text-ink-muted">
                          <div className="flex flex-wrap items-center gap-2">
                            {project.category && (
                              <span className="rounded-full bg-brand-container px-2.5 py-0.5 font-medium text-on-brand-container">
                                {PROJECT_CATEGORY_LABELS[project.category]}
                              </span>
                            )}
                            {project.status && <ProjectStatusBadge status={project.status} />}
                          </div>
                          <time dateTime={project.date} className="font-mono">
                            {project.date}
                          </time>
                        </div>
                        <h3 className="font-display text-[1.7rem] leading-tight tracking-[-0.015em] text-ink transition-colors group-hover:text-accent">
                          {project.title}
                        </h3>
                        <p className="mt-3 text-[0.975rem] leading-relaxed text-ink-secondary">
                          {project.description}
                        </p>
                      </div>
                      <span className="mt-5 inline-flex items-center gap-1.5 font-sans text-sm font-medium text-on-brand-container transition-colors group-hover:text-accent">
                        View project{" "}
                        <ArrowRight
                          className="size-4 text-accent transition-transform group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </SmartLink>
                </article>
              ))}
            </div>
          </section>
        )}

        <section className="border-t border-outline-subtle py-16 sm:py-20">
          <SectionHeading title="Selected publications" href="/publications/" />
          <div className="rounded-2xl border border-outline-subtle bg-surface-card px-6 sm:px-7 divide-y divide-outline-subtle/75">
            {publications.map((publication) => {
              const quickLinks = getPublicationLinks(publication, ["pdf", "code", "arxiv", "project"]).slice(0, 3);
              return (
                <article
                  key={publication.id}
                  className="grid gap-3 py-6 sm:grid-cols-[4.5rem_1fr] sm:gap-6"
                >
                  <span className="inline-flex h-fit w-fit items-center rounded-full bg-brand-container px-2.5 py-0.5 font-mono text-xs font-medium text-on-brand-container sm:mt-1">
                    {publication.year}
                  </span>
                  <div>
                    <h3 className="font-display text-[1.45rem] leading-snug tracking-[-0.01em] text-ink">
                      <SmartLink
                        href={`/publications/#pub-${publication.id}`}
                        className="transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
                      >
                        {publication.title}
                      </SmartLink>
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {publication.authors}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-ink-muted">
                      <span className="italic">
                        {publication.journal || publication.booktitle}
                      </span>
                      {publication.verification === "unverified" && (
                        <span className="rounded-full border border-[var(--status-wip)]/30 bg-[var(--status-wip-bg)] px-2.5 py-0.5 font-sans text-xs text-[var(--status-wip)]">
                          Details pending verification
                        </span>
                      )}
                      {quickLinks.length > 0 && (
                        <div className="flex flex-wrap items-center gap-3 font-sans text-xs font-medium">
                          {quickLinks.map((link) => (
                            <SmartLink
                              key={link.kind}
                              href={link.href}
                              className="text-accent underline decoration-accent-border underline-offset-4 hover:decoration-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
                            >
                              {link.label}
                            </SmartLink>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="border-t border-outline-subtle py-16 sm:py-20">
          <SectionHeading title="Research interests" />
          <div className="grid gap-5 md:grid-cols-3">
            {siteProfile.focusAreas.map((area, index) => (
              <div
                key={area.title}
                className="rounded-2xl border border-outline-subtle bg-surface-card p-6"
              >
                <span className="font-mono text-xs font-medium text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-display text-2xl leading-tight tracking-[-0.015em] text-ink">
                  {area.title}
                </h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-secondary">
                  {area.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <div className="grid gap-12 border-t border-outline-subtle py-16 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          {posts.length > 0 && (
            <section>
              <SectionHeading title="Recent writing" href="/blog/" />
              <div className="space-y-4">
                {posts.map((post) => {
                  const minutes = getPostReadingMinutes(post.slug);
                  return (
                    <article
                      key={post.slug}
                      className="rounded-2xl border border-outline-subtle bg-surface-card p-6 transition-all duration-200 hover:border-outline-strong hover:shadow-[0_12px_30px_-22px_rgba(21,54,53,0.4)]"
                    >
                      <SmartLink
                        href={postHref(post.slug)}
                        className="group block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-surface-card"
                      >
                        <div className="flex items-center gap-2.5 font-sans text-xs text-ink-muted">
                          <time className="font-mono" dateTime={post.date}>
                            {post.date}
                          </time>
                          <span className="size-1 rounded-full bg-outline-strong" aria-hidden="true" />
                          <span>{minutes} min read</span>
                        </div>
                        <h3 className="mt-2 font-display text-[1.45rem] leading-tight tracking-[-0.015em] text-ink transition-colors group-hover:text-accent">
                          {post.title}
                        </h3>
                        <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-secondary">
                          {post.excerpt}
                        </p>
                        <div className="mt-3.5 flex flex-wrap gap-1.5">
                          {post.tags.map((tag) => (
                            <Tag key={tag}>{tag}</Tag>
                          ))}
                        </div>
                      </SmartLink>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          <section>
            <SectionHeading title="Latest updates" />
            <div className="rounded-2xl border border-outline-subtle bg-surface-card p-6">
              <ol className="divide-y divide-outline-subtle/75">
                {updates.slice(0, 5).map((update) => (
                  <li
                    key={`${update.date}-${update.content}`}
                    className="relative flex gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border border-outline-subtle bg-surface-low">
                      <UpdateTimelineIcon icon={update.icon} />
                    </div>
                    <div>
                      <time
                        className="font-mono text-xs text-ink-muted"
                        dateTime={update.date}
                      >
                        {update.date}
                      </time>
                      {isSafeHref(update.link) ? (
                        <SmartLink
                          href={update.link}
                          {...(isExternalHref(update.link)
                            ? { target: "_blank", rel: "noopener noreferrer" }
                            : {})}
                          className="mt-1 block text-[0.9375rem] leading-relaxed text-ink-secondary transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
                        >
                          {update.content}
                        </SmartLink>
                      ) : (
                        <p className="mt-1 text-[0.9375rem] leading-relaxed text-ink-secondary">
                          {update.content}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </div>

        <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#153635] px-6 py-10 text-white sm:px-10 sm:py-12">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl leading-tight sm:text-4xl">
              Let&apos;s explore a problem together.
            </h2>
            <p className="mt-4 leading-relaxed text-white/75">
              {siteProfile.contactIntro}
            </p>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 font-sans text-sm font-medium">
              {siteProfile.links.map((link) => (
                <SmartLink
                  key={link.href}
                  href={link.href}
                  className="inline-flex items-center rounded-sm text-white underline decoration-white/35 underline-offset-4 transition-colors hover:decoration-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-[#153635]"
                >
                  {link.label}
                </SmartLink>
              ))}
            </div>
          </div>
          <div
            className="pointer-events-none absolute -right-14 -top-24 size-72 rounded-full border border-white/10"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -right-3 -top-12 size-44 rounded-full border border-[#e6b197]/20"
            aria-hidden="true"
          />
        </section>
      </main>
    </div>
  );
}
