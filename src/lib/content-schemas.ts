import { z } from "zod";
import { assertSafeContentSlug } from "./content-id";
import { isSafeHttpUrl, isSafeLocalHref } from "./links";

const trimmedString = z.string().trim().min(1);

function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function isYearMonth(value: string): boolean {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  return Boolean(match && Number(match[2]) >= 1 && Number(match[2]) <= 12);
}

function isSafeHref(value: string): boolean {
  return isSafeLocalHref(value) || isSafeHttpUrl(value);
}

const calendarDate = trimmedString.refine(isCalendarDate, {
  message: "must be a valid date in YYYY-MM-DD format",
});
const yearMonth = trimmedString.refine(isYearMonth, {
  message: "must be a valid date in YYYY-MM format",
});
const safeHref = trimmedString.refine(isSafeHref, {
  message: "must be a safe local path or HTTP(S) URL",
});
const httpUrl = z.url().refine((value) => /^https?:\/\//i.test(value), {
  message: "must be an HTTP(S) URL",
});
const slug = trimmedString.regex(/^[A-Za-z0-9-]+$/, {
  message: "must contain only A-Z, a-z, 0-9, or hyphens",
});

function uniqueTrimmedStrings(values: string[]): string[] {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

export const postLanguages = ["en", "zh"] as const;

export const postFrontmatterSchema = z.object({
  title: trimmedString,
  date: calendarDate,
  excerpt: trimmedString,
  tags: z
    .preprocess(
      // Drop empty segments before validating, so a trailing comma ("a, b,")
      // surfaces as a working tag list instead of a confusing empty-string
      // error pointing at an index the author never wrote.
      (value) =>
        typeof value === "string"
          ? value.split(",").map((tag) => tag.trim()).filter(Boolean)
          : (value ?? []),
      z.array(slug)
    )
    .transform(uniqueTrimmedStrings),
  // Content language, used for `og:locale`. Defaults to English.
  lang: z.enum(postLanguages).optional(),
  lastUpdated: calendarDate.optional(),
  // Authoring flag. Drafts pass the same validation as published entries, but
  // a production build hides them (see src/lib/content-drafts.ts).
  draft: z.boolean().optional(),
});

export type PostFrontmatter = z.infer<typeof postFrontmatterSchema> & {
  slug: string;
};

export function parsePostFrontmatter(
  value: unknown,
  postSlug: string
): PostFrontmatter {
  const cleanSlug = assertSafeContentSlug(postSlug, "post slug");
  return { ...postFrontmatterSchema.parse(value), slug: cleanSlug };
}

export const projectCategories = [
  "open-source",
  "research",
  "tool",
  "dataset",
] as const;

export const projectStatuses = [
  "active",
  "maintained",
  "archived",
  "wip",
] as const;

export const projectSchema = z.object({
  id: slug,
  title: trimmedString,
  description: trimmedString,
  date: yearMonth,
  lastModified: calendarDate.optional(),
  // Optional so code libraries / CLI repositories do not require a banner image.
  thumbnail: safeHref.optional(),
  mediaType: z.enum(["image", "video"]).optional(),
  category: z.enum(projectCategories).optional(),
  status: z.enum(projectStatuses).optional(),
  featured: z.boolean().optional(),
  links: z
    .object({
      project: safeHref.optional(),
      code: safeHref.optional(),
      docs: safeHref.optional(),
      paper: safeHref.optional(),
      demo: safeHref.optional(),
      dataset: safeHref.optional(),
      slides: safeHref.optional(),
    })
    .optional(),
  // Display-only labels (pills, never routed): spaces and caps stay allowed,
  // unlike post tags which must be URL-safe slugs.
  tags: z.array(trimmedString).transform(uniqueTrimmedStrings).optional(),
  // Authoring flag. Drafts pass the same validation as published entries, but
  // a production build hides them (see src/lib/content-drafts.ts).
  draft: z.boolean().optional(),
});

export type ProjectCategory = (typeof projectCategories)[number];
export type ProjectStatus = (typeof projectStatuses)[number];
export type ProjectFrontmatter = z.infer<typeof projectSchema>;

export function parseProject(
  value: unknown,
  filenameId: string,
  file = `${filenameId}.json`
): ProjectFrontmatter {
  const cleanId = assertSafeContentSlug(filenameId, "project id");
  const project = projectSchema.parse(value);
  if (project.id !== cleanId) {
    throw new Error(
      `Project id "${project.id}" must equal filename "${cleanId}" (file: ${file})`
    );
  }
  return project;
}

export const materialCategories = [
  "notes",
  "slides",
  "tutorial",
  "dataset",
  "other",
] as const;

export const materialSchema = z.object({
  id: slug,
  title: trimmedString,
  description: trimmedString,
  category: z.enum(materialCategories),
  date: yearMonth,
  venue: trimmedString.optional(),
  tags: z.array(trimmedString).transform(uniqueTrimmedStrings).optional(),
  links: z
    .object({
      pdf: safeHref.optional(),
      slides: safeHref.optional(),
      code: safeHref.optional(),
      dataset: safeHref.optional(),
      url: safeHref.optional(),
    })
    .optional(),
  draft: z.boolean().optional(),
});

export type MaterialCategory = (typeof materialCategories)[number];
export type MaterialFrontmatter = z.infer<typeof materialSchema>;

export function parseMaterial(
  value: unknown,
  filenameId: string,
  file = `${filenameId}.json`
): MaterialFrontmatter {
  const cleanId = assertSafeContentSlug(filenameId, "material id");
  const material = materialSchema.parse(value);
  if (material.id !== cleanId) {
    throw new Error(
      `Material id "${material.id}" must equal filename "${cleanId}" (file: ${file})`
    );
  }
  return material;
}

export const updateIcons = [
  "award",
  "book",
  "graduation",
  "project",
  "publication",
  "blog",
] as const;

export const updateSchema = z.object({
  date: yearMonth,
  content: trimmedString,
  icon: z.enum(updateIcons, { error: "icon must be a supported update icon" }),
  link: safeHref.optional(),
});

export type UpdateFrontmatter = z.infer<typeof updateSchema>;
export type UpdateIcon = UpdateFrontmatter["icon"];

export function parseUpdate(value: unknown, file: string): UpdateFrontmatter {
  try {
    return updateSchema.parse(value);
  } catch (error) {
    throw new Error(`Invalid update "${file}": ${(error as Error).message}`);
  }
}

const profileLink = z.object({ label: trimmedString, href: httpUrl });
const navLink = z.object({ label: trimmedString, href: safeHref });

export const siteProfileSchema = z.object({
  name: trimmedString,
  navTitle: trimmedString,
  title: trimmedString,
  description: trimmedString,
  url: httpUrl,
  authorInitial: trimmedString,
  authorRole: trimmedString,
  heroTitle: z.tuple([trimmedString, trimmedString]),
  researchSummary: trimmedString,
  currentWork: trimmedString,
  contactIntro: trimmedString,
  links: z.array(profileLink),
  navLinks: z.array(navLink),
  publicationAuthorNames: z.array(trimmedString),
  publicationsIntro: trimmedString,
  focusAreas: z.array(
    z.object({ title: trimmedString, description: trimmedString })
  ),
});

export type SiteProfile = z.infer<typeof siteProfileSchema>;

export function parseSiteProfile(value: unknown): SiteProfile {
  return siteProfileSchema.parse(value);
}
