import type { Metadata } from "next";
import {
  formatBibtex,
  getAllPublications,
} from "@/lib/bibtex";
import { getAllMaterials } from "@/lib/materials";
import { siteProfile } from "@/content/site";
import { isSafeHttpUrl } from "@/lib/links";
import { JsonLd } from "@/components/meta/JsonLd";
import { buildPageMetadata } from "@/lib/metadata";
import { PageHeader } from "@/components/ui/PageHeader";
import { PublicationsExplorer } from "@/components/publications/PublicationsExplorer";
import { MaterialsSection } from "@/components/publications/MaterialsSection";

export const metadata: Metadata = buildPageMetadata({
  title: "Publications & Materials",
  description: siteProfile.publicationsIntro,
  path: "/publications/",
});

export default function PublicationsPage() {
  const publications = getAllPublications();
  const materials = getAllMaterials();
  const entries = publications.map((pub) => ({
    pub,
    bibtex: formatBibtex(pub),
  }));

  return (
    <main id="main-content" tabIndex={-1} className="distill-grid py-14 sm:py-16">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": publications.map((pub) => ({
            "@type": "ScholarlyArticle",
            headline: pub.title,
            author: pub.authors
              .split(" and ")
              .map((name) => ({ "@type": "Person", name: name.trim() })),
            ...(pub.year ? { datePublished: pub.year } : {}),
            ...((pub.journal || pub.booktitle)
              ? { isPartOf: { "@type": "Periodical", name: pub.journal || pub.booktitle } }
              : {}),
            ...(isSafeHttpUrl(pub.url) ? { url: pub.url } : {}),
          })),
        }}
      />
      <div className="col-start-2 px-4 sm:px-6 lg:px-0">
        <PageHeader
          variant="compact"
          title="Publications & Materials"
          description={siteProfile.publicationsIntro}
        />

        {materials.length > 0 && (
          <nav
            aria-label="Page sections"
            className="mb-10 flex flex-wrap gap-3 font-sans text-xs font-medium"
          >
            <a
              href="#publications"
              className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-ink-secondary transition-colors hover:border-accent-border hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Publications ({publications.length})
            </a>
            <a
              href="#materials"
              className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-ink-secondary transition-colors hover:border-accent-border hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Academic Materials ({materials.length})
            </a>
          </nav>
        )}

        <PublicationsExplorer entries={entries} />
        <MaterialsSection materials={materials} />
      </div>
    </main>
  );
}
