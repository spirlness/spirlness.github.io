import type { Metadata } from "next";
import { serif, display, sans, mono } from "@/lib/fonts";
import Navbar from "@/components/layout/Navbar";
import { SmartLink } from "@/components/ui/SmartLink";
import { siteProfile } from "@/content/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteProfile.url),
  title: {
    default: siteProfile.title,
    template: `%s — ${siteProfile.title}`,
  },
  description: siteProfile.description,
  alternates: {
    types: {
      "application/rss+xml": `${siteProfile.url}/feed.xml`,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${serif.variable} ${display.variable} ${sans.variable} ${mono.variable} antialiased`}
    >
      <body className="min-h-screen font-serif bg-surface text-stone-900 flex flex-col">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <Navbar navTitle={siteProfile.navTitle} navLinks={siteProfile.navLinks} />
        <div className="flex-1">{children}</div>
        <footer className="mt-20 border-t border-outline-subtle bg-surface-card/60">
          <div className="mx-auto flex max-w-[1180px] flex-col gap-6 px-5 py-12 font-sans text-sm text-stone-600 sm:px-8 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-display text-lg text-stone-900">
                {siteProfile.name}
                <span className="text-accent">.</span>
              </p>
              <p className="mt-1 text-xs text-stone-500">
                © {new Date().getFullYear()} {siteProfile.name} · {siteProfile.authorRole}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-stone-600">
              {siteProfile.navLinks.map((link) => (
                <SmartLink
                  key={link.href}
                  href={link.href}
                  className="capitalize transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 rounded-sm"
                >
                  {link.label.toLowerCase()}
                </SmartLink>
              ))}
              <a
                href="/feed.xml"
                className="transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 rounded-sm"
              >
                RSS
              </a>
              <span className="hidden h-3 w-px bg-outline-subtle sm:inline-block" aria-hidden="true" />
              {siteProfile.links.map((link) => (
                <SmartLink
                  key={link.href}
                  href={link.href}
                  className="text-stone-700 transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 rounded-sm"
                >
                  {link.label}
                </SmartLink>
              ))}
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
