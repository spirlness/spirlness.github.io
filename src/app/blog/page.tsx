import type { Metadata } from "next";
import { getAllPostFrontmatter, getAllTags, postHref } from "@/lib/posts";
import { buildPageMetadata } from "@/lib/metadata";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { SmartLink } from "@/components/ui/SmartLink";
import { PostCard } from "@/components/blog/PostCard";

export const metadata: Metadata = buildPageMetadata({
  title: "Blog",
  description: "Thoughts on physics, computing, and everything in between.",
  path: "/blog/",
});

export default async function BlogPage() {
  const posts = getAllPostFrontmatter();
  const tags = getAllTags(posts);

  return (
    <div className="distill-grid py-14 sm:py-16">
      <div />
      <main id="main-content" tabIndex={-1}>
        <PageHeader
          eyebrow="Essays & Notes"
          title="Blog"
          description="Thoughts on physics, computing, and everything in between."
        />

        {tags.length > 0 && (
          <nav
            aria-label="Tags"
            className="mb-10 flex flex-wrap items-center gap-2"
          >
            {tags.map(({ tag, count }) => (
              <SmartLink
                key={tag}
                href={`/blog/tag/${tag}/`}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-outline-subtle bg-surface-card px-3.5 py-1 font-sans text-xs font-medium text-stone-700 transition-colors hover:border-accent/40 hover:bg-accent-container hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                <span>#{tag}</span>
                <span className="font-mono text-[11px] text-stone-500">
                  {count}
                </span>
              </SmartLink>
            ))}
          </nav>
        )}

        <div className="space-y-5">
          {posts.length > 0 ? (
            posts.map((post) => (
              <PostCard
                key={post.slug}
                post={post}
                href={postHref(post.slug)}
                showTags
                showReadMore
              />
            ))
          ) : (
            <EmptyState>No posts found yet. Check back soon!</EmptyState>
          )}
        </div>
      </main>
      <div />
    </div>
  );
}
