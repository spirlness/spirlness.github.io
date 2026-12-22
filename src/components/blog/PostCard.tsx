import { ArrowRight } from "lucide-react";
import type { PostFrontmatter } from "@/lib/posts";
import { SmartLink } from "@/components/ui/SmartLink";
import { Tag } from "@/components/ui/Tag";

interface PostCardProps {
  post: PostFrontmatter;
  href: string;
  showTags?: boolean;
  showReadMore?: boolean;
}

export function PostCard({
  post,
  href,
  showTags = false,
  showReadMore = false,
}: PostCardProps) {
  return (
    <article className="group rounded-2xl border border-outline-subtle bg-surface-card p-6 transition-all duration-200 hover:border-outline-strong hover:shadow-[0_12px_30px_-22px_rgba(21,54,53,0.4)] sm:p-7">
      <SmartLink
        href={href}
        className="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4"
      >
        <div className="mb-2.5 flex flex-col justify-between gap-2 md:flex-row md:items-baseline">
          <h2 className="font-display text-2xl leading-snug tracking-[-0.015em] text-stone-950 transition-colors group-hover:text-accent group-focus-within:text-accent">
            {post.title}
          </h2>
          <time className="shrink-0 font-mono text-xs text-stone-500">
            {post.date}
          </time>
        </div>
        <p className="text-[1.025rem] leading-relaxed text-stone-600">
          {post.excerpt}
        </p>
        {showTags && post.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <Tag key={tag}>#{tag}</Tag>
            ))}
          </div>
        )}
        {showReadMore && (
          <div className="mt-5 inline-flex items-center gap-1.5 font-sans text-xs font-semibold tracking-[0.1em] text-brand transition-colors group-hover:text-accent group-focus-within:text-accent">
            <span>READ MORE</span>
            <ArrowRight
              className="size-3.5 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </div>
        )}
      </SmartLink>
    </article>
  );
}
