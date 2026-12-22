import type { Metadata } from "next";
import {
  formatBibtex,
  getAllPublications,
  groupPublicationsByYear,
} from "@/lib/bibtex";
import { getAllMaterials } from "@/lib/materials";
import { siteProfile } from "@/content/site";
import { isSafeHttpUrl } from "@/lib/links";
import { JsonLd } from "@/components/meta/JsonLd";
import { buildPageMetadata } from "@/lib/metadata";
import { PageHeader } from "@/components/ui/PageHeader";
import { PublicationItem } from "@/components/publications/PublicationItem";
import { MaterialsSection } from "@/components/publications/MaterialsSection";

export const metadata: Metadata = buildPageMetadata({
  title: "Publications & Materials",
  description: siteProfile.publicationsIntro,
  path: "/publications/",
});

export default function PublicationsPage() {
  const publications = getAllPublications();
  const materials = getAllMaterials();
  const grouped = groupPublicationsByYear(publications);
  const years = Object.keys(grouped).sort((a, b) => parseInt(b) - parseInt(a));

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
            className="inline-flex min-h-9 items-center rounded-full bg-surface-card px-4 py-1.5 text-stone-900 shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Publications ({publications.length})
          </a>
          <a
            href="#materials"
            className="inline-flex min-h-9 items-center rounded-full px-4 py-1.5 text-stone-600 transition-colors hover:bg-surface-card/70 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Academic Materials ({materials.length})
          </a>
        </nav>
      )}

      <div id="publications" className="scroll-mt-28 space-y-10">
        {years.map((year) => (
          <section
            key={year}
            className="grid gap-4 md:grid-cols-[5.5rem_1fr] md:gap-8"
          >
            <div className="md:pt-2">
              <h2 className="inline-flex items-center rounded-full border border-brand/15 bg-brand-container/75 px-3.5 py-1 font-mono text-sm font-medium text-on-brand-container md:sticky md:top-24">
                {year}
              </h2>
            </div>
            <div className="rounded-2xl border border-outline-subtle bg-surface-card px-6 sm:px-7 divide-y divide-outline-subtle/75">
              {grouped[year].map((pub) => (
                <PublicationItem
                  key={pub.id}
                  pub={pub}
                  bibtex={formatBibtex(pub)}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      <MaterialsSection materials={materials} />
    </main>
  );
}
