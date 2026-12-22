import type { PostFrontmatter } from "@/lib/posts";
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
      <div className="border-b border-outline-subtle pb-8">
        <div className="mb-5 flex flex-wrap items-center gap-3 font-sans text-xs text-stone-600">
          <span className="font-semibold uppercase tracking-[0.14em] text-accent">
            Article
          </span>
          <span className="size-1 rounded-full bg-outline-strong" aria-hidden="true" />
          <time className="font-mono text-stone-600">{frontmatter.date}</time>
          {frontmatter.lastUpdated && (
            <time className="font-mono text-stone-500">
              Updated {frontmatter.lastUpdated}
            </time>
          )}
          <span className="size-1 rounded-full bg-outline-strong" aria-hidden="true" />
          <span className="text-stone-600">{readingMinutes} min read</span>
        </div>
        <h1 className="font-display text-4xl leading-[1.1] tracking-[-0.025em] text-stone-950 sm:text-5xl md:text-[3.4rem]">
          {frontmatter.title}
        </h1>
        {frontmatter.tags.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {frontmatter.tags.map((tag) => (
              <Tag
                key={tag}
                href={`/blog/tag/${tag}/`}
                variant="filter"
              >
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
