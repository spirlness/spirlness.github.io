import type { Publication } from "./bibtex";
import { isSafeHttpUrl, isSafeLocalHref } from "./links";

export type PublicationLinkKind =
  | "project"
  | "pdf"
  | "code"
  | "arxiv"
  | "doi"
  | "slides"
  | "poster"
  | "dataset"
  | "video"
  | "notes";

const labels: Record<PublicationLinkKind, string> = {
  project: "Project",
  pdf: "PDF",
  code: "Code",
  arxiv: "arXiv",
  doi: "DOI",
  slides: "Slides",
  poster: "Poster",
  dataset: "Dataset",
  video: "Video",
  notes: "Notes",
};

const defaultOrder: readonly PublicationLinkKind[] = [
  "project",
  "pdf",
  "code",
  "arxiv",
  "doi",
  "slides",
  "poster",
  "dataset",
  "video",
  "notes",
];

function isHttpUrl(value: string): boolean {
  return isSafeHttpUrl(value);
}

function arxivUrl(value: string | undefined): string | undefined {
  const clean = value?.trim();
  if (!clean) return undefined;
  if (isHttpUrl(clean)) return clean;
  // Both modern identifiers and legacy subject/number identifiers are supported.
  if (/^(?:\d{4}\.\d{4,5}|[a-z][a-z.-]*\/\d{7})(?:v\d+)?$/i.test(clean)) {
    return `https://arxiv.org/abs/${clean}`;
  }
  return undefined;
}

function doiUrl(value: string | undefined): string | undefined {
  const clean = value?.trim();
  if (!clean) return undefined;
  if (isHttpUrl(clean)) return clean;
  const bare = clean.replace(/^doi:\s*/i, "");
  if (/^10\.\d{4,9}\/[^\s]+$/i.test(bare)) {
    return `https://doi.org/${bare}`;
  }
  return undefined;
}

function isSafeDestination(href: string | undefined): href is string {
  if (!href) return false;
  return isHttpUrl(href) || isSafeLocalHref(href);
}

/** Shared destinations/labels; each view keeps its own ordering and presentation. */
export function getPublicationLinks(
  publication: Pick<
    Publication,
    "url" | "pdf" | "code" | "arxiv" | "doi" | "slides" | "poster" | "dataset" | "video" | "notes"
  >,
  order: readonly PublicationLinkKind[] = defaultOrder,
): { kind: PublicationLinkKind; label: string; href: string }[] {
  const targets: Record<PublicationLinkKind, string | undefined> = {
    project: publication.url,
    pdf: publication.pdf,
    code: publication.code,
    arxiv: arxivUrl(publication.arxiv),
    doi: doiUrl(publication.doi),
    slides: publication.slides,
    poster: publication.poster,
    dataset: publication.dataset,
    video: publication.video,
    notes: publication.notes,
  };
  return order.flatMap((kind) => {
    const href = targets[kind]?.trim();
    return isSafeDestination(href) ? [{ kind, label: labels[kind], href }] : [];
  });
}
