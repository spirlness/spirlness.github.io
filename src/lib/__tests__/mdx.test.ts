import { describe, expect, it, vi } from "vitest";
import { compileContent } from "../mdx";

vi.mock("../bibtex", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../bibtex")>()),
  getAllPublications: () => [
    { id: "li2024deep", type: "article", title: "Deep Learning for Physics Simulation", authors: "Li, Fuying", year: "2024" },
    { id: "li2023neural", type: "inproceedings", title: "Neural-Symbolic Physics", authors: "Li, Fuying", year: "2023" },
  ],
}));

describe("compileContent", () => {
  it("creates stable unique ids and a table of contents", async () => {
    const result = await compileContent({
      source: "## Same heading\n\nText\n\n## Same heading\n\n### Child",
      slug: "headings",
      tableOfContents: true,
    });

    expect(result.headings).toEqual([
      { id: "same-heading", text: "Same heading", level: 2 },
      { id: "same-heading-1", text: "Same heading", level: 2 },
      { id: "child", text: "Child", level: 3 },
    ]);
  });

  it("resolves citations in first-use order", async () => {
    const result = await compileContent({
      source: "First [@li2024deep], then [@li2023neural; @li2024deep].",
      slug: "citations",
      citations: true,
    });

    expect(result.references.map((reference) => reference.id)).toEqual([
      "li2024deep",
      "li2023neural",
    ]);
  });

  it("fails compilation for an unknown citation", async () => {
    await expect(
      compileContent({
        source: "Missing [@does-not-exist].",
        slug: "citations",
        citations: true,
      })
    ).rejects.toThrow(/does-not-exist/);
  });

  it("reuses citation numbers without leaking references between articles", async () => {
    const first = await compileContent({
      source: "Repeated [@li2023neural; @li2024deep; @li2023neural].",
      slug: "first", citations: true,
    });
    const second = await compileContent({
      source: "Only [@li2024deep].", slug: "second", citations: true,
    });
    const { renderToStaticMarkup } = await import("react-dom/server");
    const html = renderToStaticMarkup(first.content as React.ReactElement);
    expect(first.references.map((ref) => ref.id)).toEqual(["li2023neural", "li2024deep"]);
    expect(html.match(/href="#ref-1"/g)).toHaveLength(2);
    expect(html.match(/href="#ref-2"/g)).toHaveLength(1);
    expect(second.references.map((ref) => ref.id)).toEqual(["li2024deep"]);
  });

  it("does not enable article citations for project content", async () => {
    const result = await compileContent({
      source: "Project text [@does-not-exist].",
      slug: "project",
    });

    expect(result.references).toEqual([]);
  });
});

describe("math safety (S2)", () => {
  it.each([
    "$\\href{javascript:alert(1)}{click}$",
    "$$\\href{javascript:alert(1)}{click}$$",
    "$\\url{data:text/html,hi}$",
    "$\\href{vbscript:msgbox(1)}{x}$",
    "$\\href{file:///etc/passwd}{x}$",
    "$\\href{blob:https://evil/x}{x}$",
  ])("rejects unsafe math href %j", async (source) => {
    await expect(
      compileContent({ source, slug: "xss" })
    ).rejects.toThrow(/href|scheme|unsafe/i);
  });

  it("keeps legit https math links intact", async () => {
    const { renderToStaticMarkup } = await import("react-dom/server");
    const result = await compileContent({
      source: "$\\href{https://example.com/a}{paper}$",
      slug: "math-ok",
    });
    const html = renderToStaticMarkup(result.content as React.ReactElement);
    expect(html).toContain('href="https://example.com/a"');
  });
});
