import { describe, it, expect } from "vitest";
import {
  getPostFrontmatter,
  getPostEffectiveDate,
  readingTime,
  postHref,
} from "../posts";

describe("postHref", () => {
  it("normalizes slashes and always trailing-slashes", () => {
    expect(postHref("my-post")).toBe("/blog/my-post/");
    expect(postHref("/my-post/")).toBe("/blog/my-post/");
    expect(postHref("//my-post//")).toBe("/blog/my-post/");
  });
});

describe("getPostFrontmatter", () => {
  it("throws on an unsafe slug", () => {
    expect(() => getPostFrontmatter("../etc/passwd")).toThrow();
  });
});

describe("readingTime", () => {
  it("returns at least 1 minute and strips code fences", () => {
    expect(readingTime("hello world")).toBe(1);
    expect(readingTime("```\nnoise words here\n```")).toBe(1);
    expect(readingTime("word ".repeat(400))).toBe(2);
  });
});

describe("getPostEffectiveDate", () => {
  it("prefers lastUpdated over date", () => {
    expect(
      getPostEffectiveDate({ date: "2026-02-28", lastUpdated: "2026-06-01" })
    ).toBe("2026-06-01");
    expect(getPostEffectiveDate({ date: "2026-02-28" })).toBe("2026-02-28");
  });
});
