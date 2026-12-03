import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import TagPage from "@/app/blog/tag/[tag]/page";

const { post } = vi.hoisted(() => ({
  post: {
    slug: "physics-post",
    title: "Physics Post",
    date: "2024-01-01",
    excerpt: "A physics post",
    tags: ["physics"],
  },
}));

vi.mock("@/lib/posts", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/posts")>()),
  getPostsByTag: () => [post],
}));

describe("TagPage navigation and accessibility", () => {
  it("renders 'All Posts' back-link and post card affordances", async () => {
    const pageJsx = await TagPage({
      params: Promise.resolve({ tag: "physics" }),
    });
    const html = renderToStaticMarkup(pageJsx);

    // Verify back-link to all posts
    expect(html).toContain('href="/blog"');
    expect(html).toContain("All Posts");
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("focus-visible:ring-accent");

    // Verify post card tags and read more
    expect(html).toContain("READ MORE");
    expect(html).toContain("#physics");
  });
});
