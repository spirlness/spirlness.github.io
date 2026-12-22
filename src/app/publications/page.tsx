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
    <main id="main-content" tabIndex={-1} className="distill-grid py-16">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Publications",
          itemListElement: publications.filter((pub) => pub.verification !== "unverified").map((pub, index) => ({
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
              author: pub.authors
                .split(" and ")
                .map((name) => ({
                  "@type": "Person",
                  name: name.replace(/[{}]/g, "").trim(),
                })),
            },
          })),
        }}
      />
      <div className="col-start-2 px-6 lg:px-0">
        <PageHeader
          variant="compact"
          title="Publications & Materials"
          description={siteProfile.publicationsIntro}
        />

        {materials.length > 0 && (
          <nav aria-label="Page sections" className="mb-10 flex flex-wrap gap-4 font-sans text-sm">
            <a
              href="#publications"
              className="text-stone-700 underline decoration-stone-300 underline-offset-4 hover:text-accent hover:decoration-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
            >
              Publications ({publications.length})
            </a>
            <a
              href="#materials"
              className="text-stone-700 underline decoration-stone-300 underline-offset-4 hover:text-accent hover:decoration-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
            >
              Academic Materials ({materials.length})
            </a>
          </nav>
        )}

        <div id="publications" className="scroll-mt-24">
          {years.map((year) => (
            <section key={year} className="mb-12 relative">
              <div className="absolute -left-16 top-6 hidden lg:block">
                <span className="text-2xl font-display font-bold text-gray-600 rotate-180 [writing-mode:vertical-lr]">
                  {year}
                </span>
              </div>
              <h2 className="text-2xl font-display font-bold text-gray-600 mb-6 lg:sr-only">
                {year}
              </h2>
              <div className="space-y-2">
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
      </div>
    </main>
  );
}
