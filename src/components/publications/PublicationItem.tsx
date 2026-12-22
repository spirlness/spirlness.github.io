import type { ReactNode } from "react";
import {
  BookOpen,
  Code,
  Database,
  ExternalLink,
  FileImage,
  FileText,
  Link as LinkIcon,
  PlayCircle,
  Presentation,
  StickyNote,
} from "lucide-react";
import type { Publication } from "@/lib/bibtex";
import { siteProfile } from "@/content/site";
import {
  getPublicationLinks,
  type PublicationLinkKind,
} from "@/lib/publication-links";
import { BibTeXButton } from "@/components/publications/BibTeXButton";
import { ActionLink } from "@/components/ui/ActionLink";

/**
 * Normalize an author name so highlighting survives BibTeX format drift.
 * Strips grouping braces ({F}uying -> Fuying) and rewrites surname-first
 * entries ("Li, Fuying") to given-name-first ("Fuying Li") so all the
 * canonical forms match the same way.
 */
function normalizeAuthor(name: string): string {
  const cleaned = name.replace(/[{}]/g, "").replace(/\s+/g, " ").trim();
  const commaIndex = cleaned.indexOf(",");
  if (commaIndex !== -1) {
    const last = cleaned.slice(0, commaIndex).trim();
    const first = cleaned.slice(commaIndex + 1).trim();
    return `${first} ${last}`;
  }
  return cleaned;
}

const NORMALIZED_MY_NAMES = new Set(
  siteProfile.publicationAuthorNames.map(normalizeAuthor)
);

function HighlightAuthors({ authors }: { authors: string }) {
  const parts = authors.split(" and ");
  return (
    <span>
      {parts.map((author, index) => {
        const normalized = normalizeAuthor(author);
        const isMe = NORMALIZED_MY_NAMES.has(normalized);
        return (
          <span key={index}>
            {isMe ? (
              <strong className="font-semibold text-brand underline decoration-brand/30 underline-offset-4">
                {author}
              </strong>
            ) : (
              author
            )}
            {index < parts.length - 1 ? ", " : ""}
          </span>
        );
      })}
    </span>
  );
}

interface PublicationItemProps {
  pub: Publication;
  bibtex: string;
}

const icons: Record<PublicationLinkKind, ReactNode> = {
  project: <LinkIcon size={14} aria-hidden="true" />,
  pdf: <FileText size={14} aria-hidden="true" />,
  code: <Code size={14} aria-hidden="true" />,
  arxiv: <ExternalLink size={14} aria-hidden="true" />,
  doi: <BookOpen size={14} aria-hidden="true" />,
  slides: <Presentation size={14} aria-hidden="true" />,
  poster: <FileImage size={14} aria-hidden="true" />,
  dataset: <Database size={14} aria-hidden="true" />,
  video: <PlayCircle size={14} aria-hidden="true" />,
  notes: <StickyNote size={14} aria-hidden="true" />,
};

const PRIMARY_KINDS = new Set<PublicationLinkKind>(["pdf", "code"]);

export function PublicationItem({ pub, bibtex }: PublicationItemProps) {
  return (
    <article className="py-6 first:pt-6 last:pb-6">
      <h3 className="font-display text-[1.35rem] leading-snug tracking-[-0.01em] text-stone-950 mb-2">
        {pub.title}
      </h3>
      <div className="text-[0.95rem] leading-relaxed text-stone-600 mb-2">
        <HighlightAuthors authors={pub.authors} />
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-stone-600 mb-4">
        <span className="italic text-stone-700">
          {pub.journal || pub.booktitle}
          {pub.year ? `, ${pub.year}` : ""}
        </span>
        {pub.verification === "unverified" && (
          <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-sans text-xs text-amber-900">
            Details pending verification
          </span>
        )}
      </div>
      {pub.abstract && (
        <details className="mb-4 rounded-xl border border-outline-subtle bg-surface-low/80 px-4 py-3 text-sm text-stone-700">
          <summary className="cursor-pointer font-sans text-xs font-medium uppercase tracking-[0.08em] text-stone-700 transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded">
            Abstract
          </summary>
          <p className="mt-2.5 leading-relaxed text-stone-600">
            {pub.abstract}
          </p>
        </details>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {getPublicationLinks(pub).map((link) => (
          <ActionLink
            key={link.kind}
            href={link.href}
            icon={icons[link.kind]}
            variant={PRIMARY_KINDS.has(link.kind) ? "primary" : "default"}
          >
            <span>{link.label}</span>
          </ActionLink>
        ))}
        <BibTeXButton bibtex={bibtex} />
      </div>
    </article>
  );
}
