import type { Metadata } from "next";
import {
  getAllPostFrontmatter,
  getAllTags,
  getPostReadingMinutes,
  postHref,
} from "@/lib/posts";
import { buildPageMetadata } from "@/lib/metadata";
import { PageHeader } from "@/components/ui/PageHeader";
import { BlogCatalog } from "@/components/blog/BlogCatalog";

export const metadata: Metadata = buildPageMetadata({
  title: "Blog",
  description: "Thoughts on physics, computing, and everything in between.",
  path: "/blog/",
});

export default async function BlogPage() {
  const posts = getAllPostFrontmatter();
  const tags = getAllTags(posts);
  const items = posts.map((post) => ({
    post,
    href: postHref(post.slug),
    readingMinutes: getPostReadingMinutes(post.slug),
  }));

  return (
    <div className="distill-grid py-14 sm:py-16">
      <div />
      <main id="main-content" tabIndex={-1}>
        <PageHeader
          eyebrow="Writing & Notes"
          title="Blog"
          description="Thoughts on physics, computing, and everything in between."
        />
        <BlogCatalog items={items} tags={tags} />
      </main>
      <div />
    </div>
  );
}
