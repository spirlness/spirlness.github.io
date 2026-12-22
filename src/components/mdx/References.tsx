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
    <section className="not-prose mt-20 pt-12 border-t border-outline-subtle">
      <h2 className="font-display text-2xl tracking-[-0.015em] text-stone-950 border-b border-outline-subtle pb-3 mb-8">
        References
      </h2>
      <ol className="space-y-6">
        {references.map((pub, index) => {
          return (
            <li
              key={pub.id}
              id={`ref-${index + 1}`}
              className="flex gap-4 text-stone-700"
            >
              <span className="font-mono text-sm text-stone-500 flex-none">
                [{index + 1}]
              </span>
              <div>
                <p className="font-medium text-stone-900 leading-snug">
                  {pub.title}
                </p>
                <p className="text-sm text-stone-600 italic mt-1">
                  {pub.authors} — {pub.journal || pub.booktitle} ({pub.year})
                </p>
                <div className="flex flex-wrap gap-2 mt-3">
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
