import type { Metadata } from "next";
import { getAllProjects } from "@/lib/projects";
import { buildPageMetadata } from "@/lib/metadata";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProjectsCatalog } from "@/components/projects/ProjectsCatalog";

export const metadata: Metadata = buildPageMetadata({
  title: "Projects",
  description: "Open-source software, research benchmarks, and academic tools.",
  path: "/projects/",
});

export default async function ProjectsPage() {
  const projects = getAllProjects().sort(
    (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))
  );

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto max-w-[1180px] px-5 py-14 sm:px-8 sm:py-16"
    >
      <PageHeader
        eyebrow="Open Source & Research"
        title="Projects"
        description="Open-source software, research benchmarks, and academic tools."
      />
      <ProjectsCatalog projects={projects} />
    </main>
  );
}
