import type { Metadata } from "next";
import { siteProfile } from "@/content/site";
import { SmartLink } from "@/components/ui/SmartLink";

export const metadata: Metadata = {
  title: "Not found",
};

export default function NotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="distill-grid py-24">
      <div />
      <div className="px-6 lg:px-0">
        <div className="rounded-2xl border border-outline-subtle bg-surface-card px-6 py-14 text-center sm:px-10">
          <p className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-accent">
            404
          </p>
          <h1 className="mb-4 font-display text-4xl tracking-[-0.025em] text-stone-950">
            Page not found
          </h1>
          <p className="mx-auto mb-8 max-w-md leading-relaxed text-stone-600">
            The page you requested is not part of this static site.
          </p>
          <SmartLink
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-brand px-6 font-sans text-sm font-medium text-white transition-colors hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4"
          >
            Back to {siteProfile.name}
          </SmartLink>
        </div>
      </div>
      <div />
    </main>
  );
}
