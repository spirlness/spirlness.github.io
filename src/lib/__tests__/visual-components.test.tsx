import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import NotFound from "@/app/not-found";
import PublicationsPage from "@/app/publications/page";
import { ProjectsCatalog } from "@/components/projects/ProjectsCatalog";
import { MaterialsSection } from "@/components/publications/MaterialsSection";
import { ActionLink } from "@/components/ui/ActionLink";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Tag } from "@/components/ui/Tag";
import type {
  MaterialFrontmatter,
  ProjectFrontmatter,
} from "@/lib/content-schemas";

function assertNoFauxBoldDisplay(html: string) {
  const classes = html.match(/class="([^"]+)"/g) ?? [];
  for (const attr of classes) {
    const tokens = attr.slice(7, -1).split(/\s+/);
    expect(
      tokens.includes("font-display") && tokens.includes("font-bold")
    ).toBe(false);
  }
}

describe("Material 3 visual components & regressions", () => {
  it("renders MaterialsSection cards with semantic categories and links", () => {
    const materials: MaterialFrontmatter[] = [
      {
        id: "piml-notes",
        title: "Physics-Informed ML Notes",
        description: "Comprehensive notes on Hamiltonian neural networks.",
        date: "2026-03",
        category: "notes",
        venue: "Graduate Seminar",
        tags: ["physics", "ml"],
        links: {
          pdf: "https://example.com/notes.pdf",
          code: "https://github.com/example/notes",
        },
      },
      {
        id: "sym-dataset",
        title: "Symmetry Benchmark Dataset",
        description: "Curated trajectory benchmark.",
        date: "2026-01",
        category: "dataset",
        links: {
          dataset: "https://example.com/dataset",
        },
      },
    ];

    const html = renderToStaticMarkup(
      createElement(MaterialsSection, { materials })
    );
    expect(html).toContain('id="materials"');
    expect(html).toContain("md:grid-cols-2");
    expect(html).toContain("Physics-Informed ML Notes");
    expect(html).toContain("Symmetry Benchmark Dataset");
    expect(html).toContain("All (2)");
    expect(html).toContain("Notes");
    expect(html).toContain("Dataset");
    assertNoFauxBoldDisplay(html);
  });

  it("renders null for empty MaterialsSection", () => {
    const html = renderToStaticMarkup(
      createElement(MaterialsSection, { materials: [] })
    );
    expect(html).toBe("");
  });

  it("renders ProjectsCatalog with repository banner for imageless open-source projects and spotlight layout for odd >= 3 lists", () => {
    const projects: ProjectFrontmatter[] = [
      {
        id: "featured-oss",
        title: "Featured Open Source Toolkit",
        description: "Pure repository without thumbnail.",
        date: "2026-04",
        category: "open-source",
        status: "active",
        featured: true,
        tags: ["python", "physics"],
        links: { code: "https://github.com/example/featured" },
      },
      {
        id: "tool-a",
        title: "Tool A",
        description: "Helper library.",
        date: "2026-02",
        category: "tool",
        status: "maintained",
        thumbnail: "/projects/project-1.svg",
      },
      {
        id: "dataset-b",
        title: "Dataset B",
        description: "Open evaluation dataset.",
        date: "2025-11",
        category: "dataset",
        status: "archived",
      },
    ];

    const html = renderToStaticMarkup(
      createElement(ProjectsCatalog, { projects })
    );
    expect(html).toContain("md:grid-cols-2");
    expect(html).toContain("md:col-span-2");
    expect(html).toContain("featured-oss");
    expect(html).toContain("Active");
    expect(html).toContain("Maintained");
    expect(html).toContain("Archived");
    expect(html).toContain("3 / 3 shown");
    assertNoFauxBoldDisplay(html);
  });

  it("renders PublicationsPage with year grouping and segmented navigation", () => {
    const html = renderToStaticMarkup(createElement(PublicationsPage));
    expect(html).toContain('href="#publications"');
    expect(html).toContain('href="#materials"');
    expect(html).toContain("Academic Materials");
    assertNoFauxBoldDisplay(html);
  });

  it("renders core UI primitives and 404 page without faux-bold display headings", () => {
    const html = renderToStaticMarkup(
      <div>
        <PageHeader eyebrow="Section" title="Heading" description="Summary" />
        <ActionLink href="/projects/" variant="primary">
          Code
        </ActionLink>
        <Tag variant="filter" href="/blog/">
          #physics
        </Tag>
        <EmptyState>Nothing here yet</EmptyState>
        <NotFound />
      </div>
    );
    expect(html).toContain("Page not found");
    expect(html).toContain("Nothing here yet");
    expect(html).toContain("focus-visible:ring-accent");
    assertNoFauxBoldDisplay(html);
  });
});
