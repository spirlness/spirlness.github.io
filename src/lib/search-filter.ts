export type SearchItemKind =
  | "page"
  | "post"
  | "project"
  | "publication"
  | "material";

export interface SearchIndexItem {
  id: string;
  kind: SearchItemKind;
  title: string;
  subtitle?: string;
  href: string;
  meta?: string;
  keywords: string[];
}

function scoreItem(item: SearchIndexItem, tokens: string[]): number {
  const title = item.title.toLowerCase();
  const subtitle = (item.subtitle ?? "").toLowerCase();
  const meta = (item.meta ?? "").toLowerCase();
  const keywords = item.keywords.join(" ").toLowerCase();
  const combined = `${title} ${subtitle} ${meta} ${keywords}`;

  let score = 0;
  for (const token of tokens) {
    if (!combined.includes(token)) return -1;
    if (title.startsWith(token)) score += 12;
    else if (title.includes(token)) score += 8;
    else if (keywords.includes(token)) score += 5;
    else if (meta.includes(token)) score += 4;
    else score += 2;
  }

  // Prefer substantive content over utility navigation when scores tie.
  if (item.kind !== "page") score += 1;
  return score;
}

export function filterSearchItems(
  items: SearchIndexItem[],
  rawQuery: string,
  limit = 16
): SearchIndexItem[] {
  const normalized = rawQuery.trim().toLowerCase();
  if (!normalized) {
    return items.slice(0, limit);
  }
  const tokens = normalized.split(/\s+/).filter(Boolean);
  const scored: { item: SearchIndexItem; score: number; index: number }[] = [];
  for (let index = 0; index < items.length; index++) {
    const item = items[index];
    const score = scoreItem(item, tokens);
    if (score >= 0) {
      scored.push({ item, score, index });
    }
  }
  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  return scored.slice(0, limit).map((entry) => entry.item);
}
