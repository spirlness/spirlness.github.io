import { describe, expect, it } from "vitest";
import { readingTime } from "../reading-time";
import { compileContent } from "../mdx";

describe("reading time measures prose across languages", () => {
  it("counts unspaced Chinese and mixed Chinese/English text", () => {
    expect(readingTime("中".repeat(1200))).toBe(3);
    expect(readingTime("中".repeat(400) + "word ".repeat(200))).toBe(2);
  });

  it("excludes tilde/backtick fences, destinations and JSX attributes", () => {
    const noise = "word ".repeat(2000);
    expect(readingTime(`~~~text\n${noise}\n~~~\n\n\`\`\`text\n${noise}\n\`\`\`\n\n[Read](https://example.com/${"long/".repeat(1000)})\n\n<SideNote label="${noise}">Brief note</SideNote>`)).toBe(1);
  });
});

describe("the page owns the only h1", () => {
  it.each(["# Extra title", "<h1>Extra title</h1>"])("rejects body title %s", async source => {
    await expect(compileContent({ source, slug: "extra-title" })).rejects.toThrow(/Body headings must start at ##/);
  });

  it("preserves section headings while allowing h1 syntax in fenced code", async () => {
    const result = await compileContent({ source: "## Section\n\n```md\n# Example\n```", slug: "valid-sections", tableOfContents: true });
    expect(result.headings).toEqual([{ id: "section", text: "Section", level: 2 }]);
  });
});
