import { ArrowUp, Rss } from "lucide-react";
import { siteProfile } from "@/content/site";
import { SmartLink } from "@/components/ui/SmartLink";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-outline-subtle bg-surface-card/60 font-sans text-sm text-ink-muted">
      <div className="mx-auto max-w-[1180px] px-5 py-12 sm:px-8 sm:py-14">
        <div className="grid gap-10 md:grid-cols-[1.2fr_0.8fr_auto] md:items-start">
          <div>
            <SmartLink
              href="/"
              className="font-display text-2xl leading-none text-ink transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-surface rounded-sm"
            >
              <span className="capitalize">{siteProfile.navTitle.toLowerCase()}</span>
              <span className="text-accent">.</span>
            </SmartLink>
            <p className="mt-3 max-w-md font-serif text-[0.9375rem] leading-relaxed text-ink-secondary">
              {siteProfile.authorRole}. Exploring symmetry, neural-symbolic physics, and resilient scientific ML.
            </p>
            <p className="mt-4 text-xs text-ink-muted">
              © {new Date().getFullYear()} {siteProfile.name}. Built with Next.js and Distill aesthetics.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8">
            <nav aria-label="Footer navigation">
              <p className="mb-3 text-xs font-medium uppercase tracking-widest text-ink-muted">
                Navigate
              </p>
              <ul className="space-y-2">
                {siteProfile.navLinks.map((link) => (
                  <li key={link.href}>
                    <SmartLink
                      href={link.href}
                      className="text-ink-secondary transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
                    >
                      <span className="capitalize">{link.label.toLowerCase()}</span>
                    </SmartLink>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <p className="mb-3 text-xs font-medium uppercase tracking-widest text-ink-muted">
                Connect
              </p>
              <ul className="space-y-2">
                {siteProfile.links.map((link) => (
                  <li key={link.href}>
                    <SmartLink
                      href={link.href}
                      className="text-ink-secondary transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
                    >
                      {link.label}
                    </SmartLink>
                  </li>
                ))}
                <li>
                  <a
                    href="/feed.xml"
                    className="inline-flex items-center gap-1.5 text-ink-secondary transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
                  >
                    <Rss className="size-3.5" aria-hidden="true" />
                    <span>RSS Feed</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="md:justify-self-end">
            <a
              href="#top"
              aria-label="Back to top"
              className="inline-flex items-center gap-1.5 rounded-full border border-outline-subtle bg-surface-card px-4 py-2 text-xs font-medium text-ink-secondary transition-colors hover:border-outline-strong hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              <ArrowUp className="size-3.5" aria-hidden="true" />
              <span>Top</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
