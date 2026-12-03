import { expect, it, vi } from "vitest";
import { compileContent } from "../mdx";

const { project } = vi.hoisted(() => ({
  project: {
    id: "sample-project",
    title: "Sample Project",
    description: "A sample project description.",
    date: "2024-01",
    thumbnail: "/projects/sample.svg",
    mediaType: "image" as const,
    tags: [],
  },
}));

vi.mock("../projects", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../projects")>()),
  getProjectById: () => project,
}));

vi.mock("../mdx", () => ({
  compileContent: vi.fn(() => { throw new Error("Metadata must not compile the article body"); }),
}));

import { generateMetadata } from "../../app/projects/[id]/page";
import { generateMetadata as generatePostMetadata } from "../../app/blog/[slug]/page";

it("produces project metadata without compiling its MDX body", async () => {
  const metadata = await generateMetadata({ params: Promise.resolve({ id: "sample-project" }) });
  expect(metadata.title).toBe("Sample Project");
  expect(metadata.description).toContain("sample project description");
  expect(compileContent).not.toHaveBeenCalled();
});


it("produces blog metadata without compiling its MDX body", async () => {
  const metadata = await generatePostMetadata({ params: Promise.resolve({ slug: "how-this-site-is-built" }) });
  expect(metadata.title).toBe("这个网站是如何构建的");
  expect(metadata.description).toContain("Next.js");
  expect(compileContent).not.toHaveBeenCalled();
});
