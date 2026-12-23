import type { ReactNode } from "react";
import type { Publication } from "@/lib/bibtex";
import { FileText, ExternalLink, Code } from "lucide-react";
import {
  getPublicationLinks,
  type PublicationLinkKind,
} from "@/lib/publication-links";
import { ActionLink } from "@/components/ui/ActionLink";

interface ReferencesProps {
  references: Publication[];
}

const icons: Partial<Record<PublicationLinkKind, ReactNode>> = {
  pdf: <FileText className="w-3.5 h-3.5" aria-hidden="true" />,
  project: <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />,
  code: <Code className="w-3.5 h-3.5" aria-hidden="true" />,
  arxiv: undefined,
};

export function References({ references }: ReferencesProps) {
  if (references.length === 0) {
    return null;
  }

  return (
    <section className="not-prose mt-20 pt-10 border-t border-outline-subtle">
      <h2 className="text-2xl font-normal mb-8 font-display text-ink border-b border-outline-subtle/80 pb-2.5">
        References
      </h2>
      <ol className="space-y-4">
        {references.map((pub, index) => {
          return (
            <li
              key={pub.id}
              id={`ref-${index + 1}`}
              className="anchor-target flex gap-4 rounded-xl px-3 py-2.5 -mx-3 text-ink-secondary scroll-mt-28 transition-colors"
            >
              <span className="font-mono text-xs pt-1 text-accent flex-none">
                [{index + 1}]
              </span>
              <div>
                <p className="font-medium text-ink leading-snug">
                  {pub.title}
                </p>
                <p className="text-sm text-ink-muted italic mt-1">
                  {pub.authors} — {pub.journal || pub.booktitle} ({pub.year})
                </p>
                <div className="flex flex-wrap gap-2 mt-2.5">
                  {getPublicationLinks(pub, ["pdf", "project", "code", "arxiv"]).map((link) => (
                    <ActionLink key={link.kind} href={link.href} icon={icons[link.kind]}>
                      {link.label}
                    </ActionLink>
                  ))}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
