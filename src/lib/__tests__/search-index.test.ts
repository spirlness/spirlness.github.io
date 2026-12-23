import { describe, expect, it } from "vitest";
import {
  filterSearchItems,
  getSearchIndex,
  type SearchIndexItem,
} from "../search-index";

describe("search index", () => {
  it("indexes published posts, projects, publications, materials, and pages", () => {
    const items = getSearchIndex();
    const kinds = new Set(items.map((item) => item.kind));

    expect(kinds.has("post")).toBe(true);
    expect(kinds.has("project")).toBe(true);
    expect(kinds.has("publication")).toBe(true);
    expect(kinds.has("material")).toBe(true);
    expect(kinds.has("page")).toBe(true);

    // Publication and material entries link to deep anchors on /publications/
    const pub = items.find((item) => item.kind === "publication");
    expect(pub?.href).toMatch(/^\/publications\/#pub-/);
    const mat = items.find((item) => item.kind === "material");
    expect(mat?.href).toMatch(/^\/publications\/#material-/);
  });

  it("supports multi-token case-insensitive and Chinese matching with title ranking", () => {
    const sample: SearchIndexItem[] = [
      {
        id: "post-1",
        kind: "post",
        title: "Algorithmic Resilience in Neural Physical Systems",
        subtitle: "Dynamical systems and robustness",
        href: "/blog/algorithmic-resilience/",
        keywords: ["physics", "resilience"],
      },
      {
        id: "post-2",
        kind: "post",
        title: "这个站点的搭建方式",
        subtitle: "Next.js 静态导出与 Distill 学术排版",
        href: "/blog/how-this-site-is-built/",
        keywords: ["nextjs", "distill", "zh"],
      },
      {
        id: "page-blog",
        kind: "page",
        title: "Blog",
        subtitle: "Essays on physics and resilience",
        href: "/blog/",
        keywords: ["blog", "articles"],
      },
    ];

    const enMatches = filterSearchItems(sample, "resilience physics");
    expect(enMatches[0]?.id).toBe("post-1");

    const zhMatches = filterSearchItems(sample, "搭建 静态导出");
    expect(zhMatches).toHaveLength(1);
    expect(zhMatches[0]?.id).toBe("post-2");

    expect(filterSearchItems(sample, "nonexistent-xyz")).toEqual([]);
  });
});
