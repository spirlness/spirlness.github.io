import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { parse as parseHtml } from "parse5";
import { siteProfile } from "../src/content/site.ts";
import { parsePostFrontmatter, parseProject } from "../src/lib/content-schemas.ts";
import { readContentFile } from "../src/lib/content-files.ts";
import { EMPTY_STATIC_PARAM } from "../src/lib/content-id.ts";
import { parseSrcSet } from "../src/lib/media-srcset.ts";
import { checkCmsExport } from "./strip-cms-from-export.mjs";

const outDir = path.resolve("out");
const clean = process.argv.includes("--clean");
const metadataFiles = ["sitemap.xml", "robots.txt", "feed.xml", "opengraph-image.png"];
const pages = new Set(["/", "/blog/", "/projects/", "/publications/"]);
const draftFolders = [];
let draftCount = 0;
const siteOrigin = new URL(siteProfile.url).origin;

checkCmsExport(outDir, { clean });
for (const file of metadataFiles) {
  if (!fs.statSync(path.join(outDir, file), { throwIfNoEntry: false })?.isFile()) {
    throw new Error(`Missing exported metadata file: /${file}`);
  }
}

for (const [collection, extension] of [["posts", ".mdx"], ["projects", ".json"]]) {
  const dir = path.join("content", collection);
  if (!fs.existsSync(dir)) continue;
  for (const file of fs.readdirSync(dir).filter((name) => name.endsWith(extension))) {
    const id = path.basename(file, extension);
    const raw = readContentFile(dir, file);
    const post = collection === "posts";
    const entry = post ? parsePostFrontmatter(matter(raw).data, id) : parseProject(JSON.parse(raw), id);
    const route = `/${post ? "blog" : "projects"}/${id}/`;
    if (entry.draft) {
      if (fs.existsSync(path.join(outDir, route, "index.html"))) {
        throw new Error(`Draft page found in export: ${route}`);
      }
      draftCount++;
      const folder = path.join(outDir, collection, id);
      if (fs.existsSync(folder)) draftFolders.push(folder);
    } else {
      pages.add(route);
      if (post) {
        for (const tag of entry.tags) pages.add(`/blog/tag/${tag}/`);
      }
    }
  }
}

// Read only published pages. Their HTML is the source of truth for both
// generated anchors (headings, footnotes, etc.) and shared draft uploads.
const shared = new Set();
const anchorsByRoute = new Map();
const fragmentLinks = [];

function decodeUrlPart(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function collectPageMarkup(node, base, anchors) {
  const attrs = node.attrs ?? [];
  const id = attrs.find(({ name }) => name === "id")?.value;
  if (id) anchors.add(id);
  if (node.tagName === "a") {
    const name = attrs.find(({ name }) => name === "name")?.value;
    if (name) anchors.add(name); // Legacy named anchors are still valid.
    const href = attrs.find(({ name }) => name === "href")?.value;
    if (href?.includes("#") && URL.canParse(href, base)) {
      const url = new URL(href, base);
      if (url.origin === siteOrigin) {
        // Text-fragment directives are optional browser hints, not element IDs.
        const fragment = decodeUrlPart(url.hash.slice(1).split(":~:", 1)[0]);
        if (fragment) fragmentLinks.push({ from: base.pathname, href, url, fragment });
      }
    }
  }

  if (draftFolders.length) {
    for (const { name, value } of attrs) {
      let urls;
      if (name === "srcset" || name === "imagesrcset") urls = parseSrcSet(value) ?? [];
      else if (["href", "src", "poster", "data"].includes(name)) urls = [value];
      else continue;
      for (const candidate of urls) {
        if (!URL.canParse(candidate, base)) continue;
        const url = new URL(candidate, base);
        if (url.origin === siteOrigin) shared.add(decodeUrlPart(url.pathname));
      }
    }
  }
  for (const child of node.childNodes ?? []) collectPageMarkup(child, base, anchors);
}

for (const route of pages) {
  const file = path.join(outDir, route, "index.html");
  if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
    throw new Error(`Missing exported page: ${route}`);
  }
  const anchors = new Set();
  anchorsByRoute.set(route, anchors);
  collectPageMarkup(parseHtml(fs.readFileSync(file, "utf8")), new URL(route, siteOrigin), anchors);
}

for (const { from, href, url, fragment } of fragmentLinks) {
  const pathname = decodeUrlPart(url.pathname);
  const route = pathname.endsWith("/index.html")
    ? pathname.slice(0, -"index.html".length)
    : pathname.endsWith("/") ? pathname : pathname + "/";
  const anchors = anchorsByRoute.get(route);
  // This gate checks website pages. Assets such as PDFs and SVGs have their
  // own fragment syntax; external links never enter fragmentLinks.
  // Per HTML, #top also works when the page has no matching ID.
  if (anchors && !anchors.has(fragment) && fragment.toLowerCase() !== "top") {
    throw new Error(`Missing fragment target "${fragment}" on ${route} (link "${href}" from ${from})`);
  }
}

function checkFolder(dir, keep, description) {
  const relative = path.relative(fs.realpathSync(outDir), fs.realpathSync(dir));
  if (!relative || relative.startsWith(".." + path.sep) || relative === ".." || path.isAbsolute(relative)) {
    throw new Error(`Unexpected export directory: ${dir}`);
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const target = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      checkFolder(target, keep, description);
    } else {
      const url = "/" + path.relative(outDir, target).split(path.sep).join("/");
      if (keep(url)) continue;
      if (!clean) throw new Error(`${description} found in export: ${url}`);
      fs.unlinkSync(target);
    }
  }
  if (clean && fs.readdirSync(dir).length === 0) fs.rmdirSync(dir);
}

for (const dir of draftFolders) {
  checkFolder(dir, (url) => shared.has(url), "Draft attachment");
}
// Next writes HTML and RSC files even when the placeholder calls notFound().
for (const prefix of ["blog", "blog/tag", "projects"]) {
  const dir = path.join(outDir, prefix, EMPTY_STATIC_PARAM);
  if (fs.existsSync(dir)) {
    checkFolder(dir, (url) => fs.existsSync(path.join("public", url)), "Empty route placeholder");
  }
}
console.log(`[export] Verified ${pages.size} public pages, metadata files, CMS absence and ${draftCount} draft entries.`);
