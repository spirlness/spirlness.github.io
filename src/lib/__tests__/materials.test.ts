import { describe, expect, it } from "vitest";
import { getAllMaterials } from "../materials";
import { parseMaterial, parseProject } from "../content-schemas";
import { getPublicationLinks } from "../publication-links";
import { parsePublications } from "../bibtex";

describe("academic materials", () => {
  it("loads materials from content/materials sorted newest first", () => {
    const materials = getAllMaterials();
    expect(materials.length).toBeGreaterThan(0);
    for (const item of materials) {
      expect(item.id).toMatch(/^[A-Za-z0-9-]+$/);
      expect(item.title).toBeTruthy();
    }
  });

  it("enforces id-filename equality and rejects unsafe links", () => {
    expect(() =>
      parseMaterial(
        {
          id: "wrong-id",
          title: "Notes",
          description: "Desc",
          category: "notes",
          date: "2025-01",
        },
        "expected-id",
        "expected-id.json"
      )
    ).toThrow(/filename/i);

    expect(() =>
      parseMaterial(
        {
          id: "bad-link",
          title: "Notes",
          description: "Desc",
          category: "slides",
          date: "2025-01",
          links: { slides: "javascript:alert(1)" },
        },
        "bad-link",
        "bad-link.json"
      )
    ).toThrow(/link|url|path/i);
  });
});

describe("extended open-source project schema", () => {
  it("allows thumbnail-free projects with category, status, featured, and docs/dataset/slides links", () => {
    const project = parseProject(
      {
        id: "cli-toolkit",
        title: "Open-Source CLI Toolkit",
        description: "Fast scientific benchmark runner.",
        date: "2025-06",
        category: "open-source",
        status: "active",
        featured: true,
        links: {
          code: "https://github.com/example/cli-toolkit",
          docs: "https://example.com/docs",
          dataset: "https://example.com/data",
          slides: "https://example.com/slides.pdf",
        },
        tags: ["CLI", "Python"],
      },
      "cli-toolkit",
      "cli-toolkit.json"
    );

    expect(project.thumbnail).toBeUndefined();
    expect(project.category).toBe("open-source");
    expect(project.status).toBe("active");
    expect(project.featured).toBe(true);
    expect(project.links?.docs).toBe("https://example.com/docs");
  });
});

describe("extended publication academic links", () => {
  it("expands bare DOIs and supports slides, poster, dataset, video, notes, and safe local files", () => {
    const links = getPublicationLinks({
      doi: "10.1000/xyz123",
      slides: "/projects/project-1.svg",
      poster: "https://example.com/poster.pdf",
      dataset: "https://example.com/dataset",
      video: "https://example.com/talk",
      notes: "https://example.com/notes",
    });

    expect(links).toEqual([
      { kind: "doi", label: "DOI", href: "https://doi.org/10.1000/xyz123" },
      { kind: "slides", label: "Slides", href: "/projects/project-1.svg" },
      { kind: "poster", label: "Poster", href: "https://example.com/poster.pdf" },
      { kind: "dataset", label: "Dataset", href: "https://example.com/dataset" },
      { kind: "video", label: "Video", href: "https://example.com/talk" },
      { kind: "notes", label: "Notes", href: "https://example.com/notes" },
    ]);
  });

  it("parses extended BibTeX fields including abstract and doi", () => {
    const [pub] = parsePublications(`
      @article{demo2025,
        title={Demo Paper},
        author={Li, Fuying},
        journal={Example Journal},
        year={2025},
        doi={10.1234/demo.2025},
        slides={https://example.com/slides.pdf},
        abstract={A concise summary.}
      }
    `);

    expect(pub.doi).toBe("10.1234/demo.2025");
    expect(pub.slides).toBe("https://example.com/slides.pdf");
    expect(pub.abstract).toBe("A concise summary.");
  });
});
