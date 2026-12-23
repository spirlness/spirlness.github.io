import type { ReactNode } from "react";
import {
  BookOpen,
  ChevronDown,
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
              <strong className="font-semibold text-accent underline decoration-accent/35 underline-offset-4">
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
    <article
      id={`pub-${pub.id}`}
      className="anchor-target scroll-mt-28 rounded-xl px-3 -mx-3 py-6 first:pt-6 last:pb-6 transition-colors"
    >
      <h3 className="font-display text-[1.35rem] leading-snug tracking-[-0.01em] text-ink mb-2">
        {pub.title}
      </h3>
      <div className="text-[0.95rem] leading-relaxed text-ink-secondary mb-2">
        <HighlightAuthors authors={pub.authors} />
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-ink-muted mb-4">
        <span className="italic text-ink-secondary">
          {pub.journal || pub.booktitle}
          {pub.year ? `, ${pub.year}` : ""}
        </span>
        {pub.verification === "unverified" && (
          <span className="rounded-full border border-[var(--status-wip)]/30 bg-[var(--status-wip-bg)] px-2.5 py-0.5 font-sans text-xs text-[var(--status-wip)]">
            Details pending verification
          </span>
        )}
      </div>
      {pub.abstract && (
        <details className="group/abstract mb-4 rounded-xl border border-outline-subtle bg-surface-low/80 px-4 py-3 text-sm text-ink-secondary">
          <summary className="flex cursor-pointer list-none items-center justify-between font-sans text-xs font-medium uppercase tracking-[0.08em] text-ink transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded [&::-webkit-details-marker]:hidden">
            <span>Abstract</span>
            <ChevronDown
              className="size-4 text-ink-muted transition-transform duration-200 group-open/abstract:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <p className="mt-2.5 border-t border-outline-subtle/70 pt-2.5 leading-relaxed text-ink-secondary">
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
