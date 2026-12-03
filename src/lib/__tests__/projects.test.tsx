import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ProjectsPage from "@/app/projects/page";
import { projectHref } from "../projects";

const { project } = vi.hoisted(() => ({
  project: {
    id: "sample-project",
    title: "Sample Project",
    description: "A sample project",
    date: "2024-01",
    thumbnail: "/projects/sample.svg",
    mediaType: "image" as const,
    tags: ["Sample"],
  },
}));

vi.mock("../projects", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../projects")>()),
  getAllProjects: () => [project],
}));

describe("projectHref", () => {
  it("normalizes slashes and always trailing-slashes", () => {
    expect(projectHref("my-project")).toBe("/projects/my-project/");
    expect(projectHref("/my-project/")).toBe("/projects/my-project/");
    expect(projectHref("//my-project//")).toBe("/projects/my-project/");
  });
});

describe("getAllProjects", () => {
  it("reads every repository project with a valid id and title", async () => {
    const actual = await vi.importActual<typeof import("../projects")>("../projects");

    for (const item of actual.getAllProjects()) {
      expect(item.id).toMatch(/^[A-Za-z0-9-]+$/);
      expect(item.title).toBeTruthy();
    }
  });
});

describe("ProjectsPage", () => {
  it("renders project cards with focus-visible ring styles for accessibility", async () => {
    const pageElement = await ProjectsPage();
    const html = renderToStaticMarkup(pageElement);
    expect(html).toContain("focus-visible:ring-2");
    expect(html).toContain("focus-visible:ring-accent");
    expect(html).toContain("focus-visible:ring-offset-4");
  });
});
