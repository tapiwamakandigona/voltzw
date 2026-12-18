import { describe, expect, it } from "vitest";
import sitemap from "../sitemap";

describe("public canonical sitemap", () => {
  it("lists unique, absolute trailing-slash canonical URLs only", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const url of urls) {
      expect(url).toMatch(/^https:\/\/zesa\.tapiwa\.me\/(?:[^?#]*\/)?$/);
      expect(url).not.toMatch(/\/(?:admin|login|buy\/status)\//);
      expect(url).not.toContain("index.html");
    }
  });
});
