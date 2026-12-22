import fs from "fs";
import path from "path";
import { assertSafeContentSlug } from "./content-id";
import {
  isDraftHidden,
  resolveIncludeDrafts,
  type ContentVisibilityOptions,
} from "./content-drafts";
import { readContentFile } from "./content-files";
import {
  parseMaterial,
  type MaterialFrontmatter,
} from "./content-schemas";

export type { MaterialCategory, MaterialFrontmatter } from "./content-schemas";

const MATERIALS_PATH = path.join(process.cwd(), "content/materials");

let cachedMaterials: MaterialFrontmatter[] | null = null;

function readMaterialFile(file: string): MaterialFrontmatter {
  const filenameId = assertSafeContentSlug(file.slice(0, -5), "material id");
  const raw = readContentFile(MATERIALS_PATH, file);
  return parseMaterial(JSON.parse(raw) as unknown, filenameId, file);
}

/**
 * Return all academic materials parsed from `content/materials/*.json`,
 * sorted newest first. Returns an owned snapshot on every call.
 */
export function getAllMaterials(
  options: ContentVisibilityOptions = {}
): MaterialFrontmatter[] {
  const includeDrafts = resolveIncludeDrafts(options);
  const cacheEnabled = process.env.NODE_ENV === "production";
  if (cacheEnabled && cachedMaterials) {
    return structuredClone(
      cachedMaterials.filter((material) => !isDraftHidden(material, includeDrafts))
    );
  }

  if (!fs.existsSync(MATERIALS_PATH)) {
    return [];
  }

  const files = fs.readdirSync(MATERIALS_PATH);
  const materials: MaterialFrontmatter[] = [];

  for (const file of files) {
    if (!file.endsWith(".json")) continue;
    materials.push(readMaterialFile(file));
  }

  const sorted = materials.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  if (cacheEnabled) cachedMaterials = sorted;
  return structuredClone(
    sorted.filter((material) => !isDraftHidden(material, includeDrafts))
  );
}
