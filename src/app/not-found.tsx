import type { Metadata } from "next";
import { ArrowRight, BookOpen, FolderGit2, Home, Newspaper } from "lucide-react";
import { siteProfile } from "@/content/site";
import { SmartLink } from "@/components/ui/SmartLink";

export const metadata: Metadata = {
  title: "Not found",
};

const QUICK_DESTINATIONS = [
  { href: "/", label: "Home", description: "Research overview & atlas", icon: Home },
  { href: "/projects/", label: "Projects", description: "Open-source tools & benchmarks", icon: FolderGit2 },
  { href: "/publications/", label: "Publications", description: "Papers & academic materials", icon: BookOpen },
  { href: "/blog/", label: "Blog", description: "Long-form technical essays", icon: Newspaper },
] as const;

export default function NotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="distill-grid py-20 sm:py-28">
      <div />
      <div className="px-4 sm:px-0">
        <div className="text-center">
          <p className="font-mono text-xs font-medium tracking-[0.22em] text-accent uppercase mb-4">
            Error 404
          </p>
          <h1 className="font-display text-4xl sm:text-5xl tracking-[-0.02em] text-ink mb-4">
            Page not found
          </h1>
          <p className="mx-auto max-w-md text-ink-secondary mb-10 leading-relaxed">
            The page you requested does not exist on {siteProfile.name}&apos;s site. Jump directly to any section below or press <kbd className="rounded border border-outline-subtle bg-surface-low px-1.5 py-0.5 font-mono text-xs text-ink">⌘K</kbd> to search.
          </p>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          {QUICK_DESTINATIONS.map(({ href, label, description, icon: Icon }) => (
            <SmartLink
              key={href}
              href={href}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-outline-subtle bg-surface-card p-4 transition-colors hover:border-outline-strong hover:bg-surface-low/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-container/80 text-on-brand-container transition-colors group-hover:bg-accent-container group-hover:text-accent">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 font-sans">
                  <p className="text-sm font-medium text-ink group-hover:text-accent transition-colors">
                    {label}
                  </p>
                  <p className="truncate text-xs text-ink-muted">{description}</p>
                </div>
              </div>
              <ArrowRight className="size-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true" />
            </SmartLink>
          ))}
        </div>
      </div>
      <div />
    </main>
  );
}
