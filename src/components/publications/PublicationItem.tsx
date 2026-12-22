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
              <strong className="text-orange-700 font-semibold">{author}</strong>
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

export function PublicationItem({ pub, bibtex }: PublicationItemProps) {
  return (
    <div className="py-6 border-b border-gray-100 last:border-0">
      <h3 className="text-xl font-display font-medium text-gray-900 mb-2 leading-tight">
        {pub.title}
      </h3>
      <div className="text-gray-600 mb-2">
        <HighlightAuthors authors={pub.authors} />
      </div>
      <div className="text-gray-600 italic mb-4">
        {pub.journal || pub.booktitle}
        {pub.year ? `, ${pub.year}` : ""}
      </div>
      {pub.abstract && (
        <details className="mb-4 rounded-lg border border-stone-200 bg-stone-50/70 px-4 py-2.5 text-sm text-stone-700">
          <summary className="cursor-pointer font-sans font-medium text-stone-800 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded">
            Abstract
          </summary>
          <p className="mt-2 leading-relaxed">{pub.abstract}</p>
        </details>
      )}
      <div className="flex flex-wrap gap-3">
        {getPublicationLinks(pub).map((link) => (
          <ActionLink key={link.kind} href={link.href} icon={icons[link.kind]}>
            <span>{link.label}</span>
          </ActionLink>
        ))}
        <BibTeXButton bibtex={bibtex} />
      </div>
    </div>
  );
}
