import { expect, it, vi } from "vitest";
import { compileContent } from "../mdx";

const { project, post } = vi.hoisted(() => ({
  project: {
    id: "sample-project",
    title: "Sample Project",
    description: "A sample project description.",
    date: "2024-01",
    thumbnail: "/projects/sample.svg",
    mediaType: "image" as const,
    tags: [],
  },
  post: {
    slug: "sample-post",
    title: "Sample Post",
    date: "2024-01-01",
    excerpt: "A sample post excerpt.",
    tags: [],
  },
}));

vi.mock("../projects", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../projects")>()),
  getProjectById: () => project,
}));

vi.mock("../posts", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../posts")>()),
  getPostFrontmatter: () => post,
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
  const metadata = await generatePostMetadata({ params: Promise.resolve({ slug: "sample-post" }) });
  expect(metadata.title).toBe("Sample Post");
  expect(metadata.description).toContain("sample post excerpt");
  expect(compileContent).not.toHaveBeenCalled();
});
