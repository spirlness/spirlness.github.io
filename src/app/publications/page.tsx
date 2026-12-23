import type { Metadata } from "next";
import { formatBibtex, getAllPublications } from "@/lib/bibtex";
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
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto max-w-[1040px] px-5 py-14 sm:px-8 sm:py-16"
    >
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Publications",
          itemListElement: publications
            .filter((pub) => pub.verification !== "unverified")
            .map((pub, index) => ({
              "@type": "ListItem",
              position: index + 1,
              item: {
                "@type": "ScholarlyArticle",
                headline: pub.title,
                ...(isSafeHttpUrl(pub.url) ? { url: pub.url } : {}),
                ...(pub.year ? { datePublished: String(pub.year) } : {}),
                ...(pub.journal || pub.booktitle
                  ? { publisher: pub.journal || pub.booktitle }
                  : {}),
                author: pub.authors.split(" and ").map((name) => ({
                  "@type": "Person",
                  name: name.replace(/[{}]/g, "").trim(),
                })),
              },
            })),
        }}
      />

      <PageHeader
        eyebrow="Research Output"
        variant="compact"
        title="Publications & Materials"
        description={siteProfile.publicationsIntro}
      />

      {materials.length > 0 && (
        <nav
          aria-label="Page sections"
          className="mb-12 inline-flex flex-wrap items-center gap-1.5 rounded-full border border-outline-subtle bg-surface-low p-1.5 font-sans text-xs font-medium"
        >
          <a
            href="#publications"
            className="inline-flex min-h-9 items-center rounded-full bg-surface-card px-4 py-1.5 text-ink shadow-[0_1px_2px_rgba(0,0,0,0.08)] transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Publications ({publications.length})
          </a>
          <a
            href="#materials"
            className="inline-flex min-h-9 items-center rounded-full px-4 py-1.5 text-ink-secondary transition-colors hover:bg-surface-card/70 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Academic Materials ({materials.length})
          </a>
        </nav>
      )}

      <PublicationsExplorer entries={entries} />
      <MaterialsSection materials={materials} />
    </main>
  );
}
