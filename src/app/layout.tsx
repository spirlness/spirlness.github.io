import type { Metadata } from "next";
import { serif, display, sans, mono } from "@/lib/fonts";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import { getSearchIndex } from "@/lib/search-index";
import Navbar from "@/components/layout/Navbar";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { SiteFooter } from "@/components/layout/SiteFooter";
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
  const searchIndex = getSearchIndex();

  return (
    <html
      id="top"
      lang="en"
      suppressHydrationWarning
      className={`${serif.variable} ${display.variable} ${sans.variable} ${mono.variable} antialiased scroll-smooth`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col font-serif bg-surface text-ink">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <Navbar navTitle={siteProfile.navTitle} navLinks={siteProfile.navLinks} />
        <CommandPalette items={searchIndex} />
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
