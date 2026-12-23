import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { compileContent } from "../mdx";
import { MathBlock } from "@/components/mdx/MathBlock";
import { ReadingProgressBar } from "@/components/blog/ReadingProgressBar";

describe("Distill reading enhancements", () => {
  it("attaches data-citation-index and heading anchor buttons during MDX compilation", async () => {
    const { content } = await compileContent({
      source: "## Introduction\n\nEnergy conservation stabilizes training [@li2024deep].",
      slug: "reading-enhancements",
      citations: true,
      tableOfContents: true,
    });

    const html = renderToStaticMarkup(content);
    expect(html).toContain('href="#ref-1"');
    expect(html).toContain('data-citation-index="1"');
    expect(html).toContain('data-citation-key="li2024deep"');
    expect(html).toContain('aria-label="Copy link to section"');
  });

  it("renders MathBlock with LaTeX copy button and equation label", () => {
    const html = renderToStaticMarkup(
      <MathBlock equation="E = mc^2" label="1" />
    );

    expect(html).toContain('aria-label="Copy LaTeX equation"');
    expect(html).toContain("(1)");
  });

  it("marks ReadingProgressBar as decorative for assistive tech", () => {
    const html = renderToStaticMarkup(<ReadingProgressBar />);
    expect(html).toContain('aria-hidden="true"');
  });
});
