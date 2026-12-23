import { Rss } from "lucide-react";
import { siteProfile } from "@/content/site";
import { SmartLink } from "@/components/ui/SmartLink";
import { CopyPostLinkButton } from "@/components/blog/CopyPostLinkButton";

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
      <div className="border-t border-outline-subtle pt-8 sm:pt-12 space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              aria-hidden="true"
              className="w-12 h-12 rounded-full bg-brand text-white flex items-center justify-center font-display text-lg"
            >
              {siteProfile.authorInitial}
            </div>
            <div>
              <p className="font-sans font-semibold text-ink">{siteProfile.name}</p>
              <p className="font-sans text-sm text-ink-muted">{siteProfile.authorRole}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <CopyPostLinkButton />
            <a
              href="/feed.xml"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-outline-subtle bg-surface-card px-3.5 py-1.5 font-sans text-xs font-medium text-ink-secondary transition-colors hover:border-outline-strong hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              <Rss className="size-3.5" aria-hidden="true" />
              <span>RSS</span>
            </a>
          </div>
        </div>

        {(newer || older) && (
          <nav
            aria-label="Post navigation"
            className="grid gap-4 border-t border-outline-subtle/75 pt-6 text-sm sm:grid-cols-2"
          >
            {older ? (
              <SmartLink
                href={older.href}
                aria-label={`Older post: ${older.title}`}
                className="group rounded-2xl border border-outline-subtle bg-surface-card p-5 transition-colors hover:border-outline-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="block text-[11px] font-sans font-semibold tracking-widest text-ink-muted uppercase mb-1.5">
                  ← Older
                </span>
                <span className="font-display text-lg leading-snug text-ink group-hover:text-accent group-focus-visible:text-accent transition-colors">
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
                <span className="block text-[11px] font-sans font-semibold tracking-widest text-ink-muted uppercase mb-1.5">
                  Newer →
                </span>
                <span className="font-display text-lg leading-snug text-ink group-hover:text-accent group-focus-visible:text-accent transition-colors">
                  {newer.title}
                </span>
              </SmartLink>
            ) : (
              <span />
            )}
          </nav>
        )}

        {related.length > 0 && (
          <div className="border-t border-outline-subtle/75 pt-6">
            <p className="text-[11px] font-sans font-semibold tracking-widest text-ink-muted uppercase mb-4">
              Related
            </p>
            <ul className="space-y-3">
              {related.map((post) => (
                <li key={post.href}>
                  <SmartLink
                    href={post.href}
                    className="group inline-flex flex-col gap-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-md p-1 -m-1"
                  >
                    <span className="font-display text-lg text-ink group-hover:text-accent group-focus-visible:text-accent transition-colors">
                      {post.title}
                    </span>
                    <span className="text-xs text-ink-muted font-mono">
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
