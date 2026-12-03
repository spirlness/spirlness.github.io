import { parseSiteProfile } from "@/lib/content-schemas";

export const siteProfile = parseSiteProfile({
  name: "Li Fuying",
  navTitle: "LI FUYING",
  title: "Li Fuying",
  description: "Personal website for Li Fuying",
  url: "https://spirlness.github.io",
  authorInitial: "L",
  authorRole: "Personal Website",
  heroTitle: ["Li Fuying", "Personal Website."],
  researchSummary:
    "A minimal personal site for notes, projects, and updates.",
  currentWork:
    "Content will be added here as it becomes available.",
  contactIntro:
    "You can find me on GitHub.",
  links: [
    {
      label: "GitHub",
      href: "https://github.com/spirlness",
    },
  ],
  navLinks: [
    { href: "/", label: "HOME" },
    { href: "/projects/", label: "PROJECTS" },
    { href: "/publications/", label: "PUBLICATIONS" },
    { href: "/blog/", label: "BLOG" },
  ],
  publicationAuthorNames: ["Li, Fuying", "Fuying Li", "Li Fuying"],
  publicationsIntro:
    "Publications will appear here when available.",
  focusAreas: [],
});
