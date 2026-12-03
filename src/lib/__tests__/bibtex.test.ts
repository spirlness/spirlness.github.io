import { describe, it, expect } from "vitest";
import {
  formatBibtex,
  getAllPublications,
  groupPublicationsByYear,
  parsePublications,
} from "../bibtex";

const fixture = `@article{smith2021, title = {{Deep} Physics}, author = {Doe, J}, year = {2021}}
@inproceedings{smith2020, title = {Older Work}, author = {Doe, J and Roe, R}, year = {2020}}`;

describe("getAllPublications", () => {
  it("returns an array even when the repository has no references.bib", () => {
    expect(Array.isArray(getAllPublications())).toBe(true);
  });

  it("sorts parsed publications by year descending", () => {
    const pubs = parsePublications(fixture);

    for (let i = 0; i < pubs.length - 1; i++) {
      expect(pubs[i].year).toBe("2021");
      expect(pubs[i + 1].year).toBe("2020");
    }
  });

  it("strips braces from fields", () => {
    const [pub] = parsePublications(fixture);
    expect(pub.title).toBe("Deep Physics");
    expect(pub.authors).toBe("Doe, J");
  });

  it("provides fallback values for missing fields", () => {
    const [pub] = parsePublications("@article{fallback, note = {x}}");
    expect(pub.id).toBe("fallback");
    expect(pub.title).toBe("(Untitled)");
    expect(pub.authors).toBe("Unknown");
    expect(pub.year).toBe("Unknown");
  });
});

describe("parsePublications", () => {
  const entry = (key: string) =>
    `@article{${key}, title = {T}, author = {Doe, J}, year = {2020}}`;

  it("normalizes a well-formed entry", () => {
    const [pub] = parsePublications(entry("smith2020"));
    expect(pub).toMatchObject({
      id: "smith2020",
      type: "article",
      title: "T",
      authors: "Doe, J",
      year: "2020",
    });
  });

  it("rejects an entry with no citation key", () => {
    expect(() =>
      parsePublications(
        "@article{, title = {No Key}, author = {Doe, J}, year = {2020}}"
      )
    ).toThrow(/unusable citation key/);
  });

  it("rejects a key the [@key] citation syntax cannot express", () => {
    expect(() => parsePublications(entry("smith_2020"))).toThrow(
      /unusable citation key/
    );
    expect(() => parsePublications(entry("smith.2020"))).toThrow(
      /unusable citation key/
    );
  });

  it("fails on a parse error instead of dropping the entry", () => {
    expect(() => parsePublications("@article{broken, title = {unclosed")).toThrow(
      /Failed to parse/
    );
  });
});

describe("groupPublicationsByYear", () => {
  it("groups publications into year buckets", () => {
    const pubs = parsePublications(fixture);
    const groups = groupPublicationsByYear(pubs);

    const totalGrouped = Object.values(groups).reduce(
      (sum, arr) => sum + arr.length,
      0
    );
    expect(totalGrouped).toBe(pubs.length);
    expect(Object.keys(groups).sort()).toEqual(["2020", "2021"]);
  });
});

describe("formatBibtex", () => {
  it("emits a pasteable entry with the citation key", () => {
    const [pub] = parsePublications(fixture);
    const bib = formatBibtex(pub);
    expect(bib).toContain(`@${pub.type}{${pub.id},`);
    expect(bib).toContain(`title = {${pub.title}}`);
    expect(bib.trim().endsWith("}")).toBe(true);
  });
});
