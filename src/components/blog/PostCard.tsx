import { ArrowRight, Clock } from "lucide-react";
import type { PostFrontmatter } from "@/lib/posts";
import { SmartLink } from "@/components/ui/SmartLink";
import { Tag } from "@/components/ui/Tag";

interface PostCardProps {
  post: PostFrontmatter;
  href: string;
  readingMinutes?: number;
  showTags?: boolean;
  showReadMore?: boolean;
}

export function PostCard({
  post,
  href,
  readingMinutes,
  showTags = false,
  showReadMore = false,
}: PostCardProps) {
  return (
    <article className="group rounded-2xl border border-outline-subtle bg-surface-card p-6 sm:p-7 transition-all duration-200 hover:border-outline-strong hover:shadow-[0_12px_30px_-22px_rgba(21,54,53,0.4)]">
      <SmartLink
        href={href}
        className="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-surface-card"
      >
        <div className="mb-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-xs text-ink-muted">
          <time className="font-mono" dateTime={post.date}>
            {post.date}
          </time>
          {typeof readingMinutes === "number" && (
            <>
              <span className="size-1 rounded-full bg-outline-strong" aria-hidden="true" />
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3" aria-hidden="true" />
                {readingMinutes} min read
              </span>
            </>
          )}
          {post.lang === "zh" && (
            <>
              <span className="size-1 rounded-full bg-outline-strong" aria-hidden="true" />
              <span className="rounded-full bg-surface-low border border-outline-subtle px-2 py-0.5 text-[11px] font-medium text-ink-secondary">
                中文
              </span>
            </>
          )}
        </div>

        <h2 className="text-[1.7rem] leading-snug font-display tracking-[-0.015em] text-ink group-hover:text-accent group-focus-within:text-accent transition-colors">
          {post.title}
        </h2>

        <p className="mt-2.5 text-ink-secondary leading-relaxed text-[1.025rem]">
          {post.excerpt}
        </p>

        {showTags && post.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Tag key={tag} variant="muted">
                #{tag}
              </Tag>
            ))}
          </div>
        )}

        {showReadMore && (
          <div className="mt-4 inline-flex items-center gap-1.5 font-sans text-xs font-semibold tracking-wider text-ink-secondary group-hover:text-accent group-focus-within:text-accent transition-colors">
            <span>READ MORE</span>
            <ArrowRight
              className="size-3.5 text-accent transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </div>
        )}
      </SmartLink>
    </article>
  );
}
