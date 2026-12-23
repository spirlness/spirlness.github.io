import { getAllPublications } from "./bibtex";
import { getAllMaterials } from "./materials";
import { getAllPostFrontmatter, postHref } from "./posts";
import { getAllProjects, projectHref } from "./projects";
import type { SearchIndexItem } from "./search-filter";

export {
  filterSearchItems,
  type SearchIndexItem,
  type SearchItemKind,
} from "./search-filter";

const STATIC_PAGES: SearchIndexItem[] = [
  {
    id: "page-home",
    kind: "page",
    title: "Home",
    subtitle: "Research overview, atlas, and latest updates",
    href: "/",
    keywords: ["home", "index", "about", "overview", "首页", "主页"],
  },
  {
    id: "page-projects",
    kind: "page",
    title: "Projects",
    subtitle: "Open-source software, research benchmarks, and tools",
    href: "/projects/",
    keywords: ["projects", "open source", "code", "tools", "项目", "开源"],
  },
  {
    id: "page-publications",
    kind: "page",
    title: "Publications & Materials",
    subtitle: "Academic papers, BibTeX citations, notes, and slides",
    href: "/publications/",
    keywords: ["publications", "papers", "bibtex", "materials", "notes", "论文", "学术资料"],
  },
  {
    id: "page-blog",
    kind: "page",
    title: "Blog",
    subtitle: "Long-form technical essays on physics and deep learning",
    href: "/blog/",
    keywords: ["blog", "writing", "articles", "essays", "博客", "文章"],
  },
  {
    id: "page-rss",
    kind: "page",
    title: "RSS Feed",
    subtitle: "Subscribe to new blog posts via Atom/RSS",
    href: "/feed.xml",
    keywords: ["rss", "feed", "xml", "subscribe", "订阅"],
  },
];

/**
 * Assemble a compact static search index on the server from published
 * (non-draft) site content only.
 */
export function getSearchIndex(): SearchIndexItem[] {
  const posts = getAllPostFrontmatter().map<SearchIndexItem>((post) => ({
    id: `post-${post.slug}`,
    kind: "post",
    title: post.title,
    subtitle: post.excerpt,
    href: postHref(post.slug),
    meta: post.date,
    keywords: [...post.tags, post.slug, post.lang ?? "en"],
  }));

  const projects = getAllProjects().map<SearchIndexItem>((project) => ({
    id: `project-${project.id}`,
    kind: "project",
    title: project.title,
    subtitle: project.description,
    href: projectHref(project.id),
    meta: project.date,
    keywords: [
      ...(project.tags ?? []),
      ...(project.category ? [project.category] : []),
      ...(project.status ? [project.status] : []),
      project.id,
    ],
  }));

  const publications = getAllPublications().map<SearchIndexItem>((pub) => ({
    id: `publication-${pub.id}`,
    kind: "publication",
    title: pub.title,
    subtitle: `${pub.authors} — ${pub.journal || pub.booktitle || ""}`.trim(),
    href: `/publications/#pub-${pub.id}`,
    meta: pub.year,
    keywords: [
      pub.id,
      pub.authors,
      pub.journal ?? "",
      pub.booktitle ?? "",
      pub.year ?? "",
    ].filter(Boolean),
  }));

  const materials = getAllMaterials().map<SearchIndexItem>((material) => ({
    id: `material-${material.id}`,
    kind: "material",
    title: material.title,
    subtitle: material.description,
    href: `/publications/#material-${material.id}`,
    meta: material.date,
    keywords: [
      ...(material.tags ?? []),
      material.category,
      material.venue ?? "",
      material.id,
    ].filter(Boolean),
  }));

  return [...posts, ...projects, ...publications, ...materials, ...STATIC_PAGES];
}
