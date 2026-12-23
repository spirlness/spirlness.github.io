import { ArrowLeft, Clock } from "lucide-react";
import type { PostFrontmatter } from "@/lib/posts";
import { SmartLink } from "@/components/ui/SmartLink";
import { Tag } from "@/components/ui/Tag";

interface PostHeaderProps {
  frontmatter: PostFrontmatter;
  readingMinutes: number;
}

export function PostHeader({
  frontmatter,
  readingMinutes,
}: PostHeaderProps) {
  return (
    <header className="distill-grid mb-10 sm:mb-14">
      <div />
      <div className="border-b border-border pb-8 sm:pb-10">
        <SmartLink
          href="/blog/"
          className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-ink-muted hover:text-accent transition-colors mb-7 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg rounded"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>All Posts</span>
        </SmartLink>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-5 font-sans text-xs text-ink-muted">
          <span className="font-semibold tracking-widest text-accent uppercase">
            Article
          </span>
          <span className="size-1 rounded-full bg-border" aria-hidden="true" />
          <time className="font-mono" dateTime={frontmatter.date}>
            {frontmatter.date}
          </time>
          {frontmatter.lastUpdated && (
            <>
              <span className="size-1 rounded-full bg-border" aria-hidden="true" />
              <time className="font-mono" dateTime={frontmatter.lastUpdated}>
                Updated {frontmatter.lastUpdated}
              </time>
            </>
          )}
          <span className="size-1 rounded-full bg-border" aria-hidden="true" />
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden="true" />
            {readingMinutes} min read
          </span>
          {frontmatter.lang === "zh" && (
            <>
              <span className="size-1 rounded-full bg-border" aria-hidden="true" />
              <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-ink-secondary">
                中文
              </span>
            </>
          )}
        </div>

        <h1 className="font-display font-normal text-4xl sm:text-5xl md:text-[3.5rem] tracking-[-0.025em] text-ink leading-[1.08]">
          {frontmatter.title}
        </h1>

        {frontmatter.excerpt && (
          <p className="mt-5 text-lg sm:text-[1.2rem] leading-relaxed text-ink-secondary">
            {frontmatter.excerpt}
          </p>
        )}

        {frontmatter.tags.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {frontmatter.tags.map((tag) => (
              <Tag key={tag} href={`/blog/tag/${tag}/`} variant="filter">
                #{tag}
              </Tag>
            ))}
          </div>
        )}
      </div>
      <div />
    </header>
  );
}
