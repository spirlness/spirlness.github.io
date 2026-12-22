import { siteProfile } from "@/content/site";
import { SmartLink } from "@/components/ui/SmartLink";

interface PostLink {
  href: string;
  title: string;
}

interface DatedPostLink extends PostLink {
  date: string;
}

interface PostFooterProps {
  newer?: PostLink;
  older?: PostLink;
  related: DatedPostLink[];
}

export function PostFooter({ newer, older, related }: PostFooterProps) {
  return (
    <footer className="distill-grid mt-16 sm:mt-24">
      <div />
      <div className="space-y-10 border-t border-outline-subtle pt-8 sm:pt-12">
        <div className="flex items-center gap-4 rounded-2xl border border-outline-subtle bg-surface-card p-5">
          <div
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand font-display text-xl text-white"
          >
            {siteProfile.authorInitial}
          </div>
          <div>
            <p className="font-sans text-sm font-semibold text-stone-900">
              {siteProfile.name}
            </p>
            <p className="font-sans text-xs text-stone-600">
              {siteProfile.authorRole}
            </p>
          </div>
        </div>

        {(newer || older) && (
          <nav
            aria-label="Post navigation"
            className="grid gap-4 sm:grid-cols-2"
          >
            {older ? (
              <SmartLink
                href={older.href}
                aria-label={`Older post: ${older.title}`}
                className="group rounded-2xl border border-outline-subtle bg-surface-card p-5 transition-colors hover:border-outline-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="mb-1.5 block font-sans text-xs font-semibold uppercase tracking-[0.12em] text-stone-500">
                  ← Older
                </span>
                <span className="font-display text-lg text-stone-900 transition-colors group-hover:text-accent group-focus-visible:text-accent">
                  {older.title}
                </span>
              </SmartLink>
            ) : (
              <span />
            )}
            {newer ? (
              <SmartLink
                href={newer.href}
                aria-label={`Newer post: ${newer.title}`}
                className="group rounded-2xl border border-outline-subtle bg-surface-card p-5 text-right transition-colors hover:border-outline-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="mb-1.5 block font-sans text-xs font-semibold uppercase tracking-[0.12em] text-stone-500">
                  Newer →
                </span>
                <span className="font-display text-lg text-stone-900 transition-colors group-hover:text-accent group-focus-visible:text-accent">
                  {newer.title}
                </span>
              </SmartLink>
            ) : (
              <span />
            )}
          </nav>
        )}

        {related.length > 0 && (
          <div className="border-t border-outline-subtle pt-8">
            <p className="mb-4 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">
              Related
            </p>
            <ul className="space-y-3">
              {related.map((post) => (
                <li key={post.href}>
                  <SmartLink
                    href={post.href}
                    className="group inline-flex flex-col gap-0.5 rounded-md p-1 -m-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <span className="font-medium text-stone-800 transition-colors group-hover:text-accent group-focus-visible:text-accent">
                      {post.title}
                    </span>
                    <span className="font-mono text-xs text-stone-500">
                      {post.date}
                    </span>
                  </SmartLink>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div />
    </footer>
  );
}
