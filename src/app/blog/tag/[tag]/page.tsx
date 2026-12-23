import type { Metadata } from "next";
import {
  getAllTags,
  getPostReadingMinutes,
  getPostsByTag,
  postHref,
} from "@/lib/posts";
import { notFound } from "next/navigation";
import { EMPTY_STATIC_PARAM } from "@/lib/content-id";
import { siteProfile } from "@/content/site";
import { buildPageMetadata } from "@/lib/metadata";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { SmartLink } from "@/components/ui/SmartLink";
import { PostCard } from "@/components/blog/PostCard";

export const dynamicParams = false;

export function generateStaticParams() {
  const tags = getAllTags();
  if (!tags.length) return [{ tag: EMPTY_STATIC_PARAM }];
  return tags.map(({ tag }) => ({ tag }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag } = await params;
  return buildPageMetadata({
    title: `Tag: ${tag}`,
    description: `Posts tagged "${tag}" on ${siteProfile.name}'s blog.`,
    path: `/blog/tag/${tag}/`,
  });
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = await params;
  if (tag === EMPTY_STATIC_PARAM) notFound();
  const posts = getPostsByTag(tag);
  if (posts.length === 0) {
    notFound();
  }

  return (
    <div className="distill-grid py-14 sm:py-16">
      <div />
      <main id="main-content" tabIndex={-1}>
        <SmartLink
          href="/blog/"
          className="mb-8 inline-flex min-h-9 items-center gap-2 rounded-full border border-outline-subtle bg-surface-card px-3.5 py-1.5 font-sans text-xs font-medium text-ink-secondary transition-colors hover:border-outline-strong hover:bg-surface-low hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          All Posts
        </SmartLink>

        <PageHeader
          eyebrow="Tag"
          title={`#${tag}`}
          description={`${posts.length} ${posts.length === 1 ? "post" : "posts"} tagged with this topic.`}
          variant="tag"
        />

        <div className="space-y-5">
          {posts.map((post) => (
            <PostCard
              key={post.slug}
              post={post}
              href={postHref(post.slug)}
              readingMinutes={getPostReadingMinutes(post.slug)}
              showTags
              showReadMore
            />
          ))}
        </div>
      </main>
      <div />
    </div>
  );
}
