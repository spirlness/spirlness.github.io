import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ResearchMap } from "@/components/home/ResearchMap";

describe("ResearchMap interactive atlas", () => {
  it("renders accessible stage controls and SVG semantics", () => {
    const html = renderToStaticMarkup(<ResearchMap />);

    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Highlight research stage"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("01 / Symmetry");
    expect(html).toContain("02 / Representation");
    expect(html).toContain("03 / Generalization");
  });
});
