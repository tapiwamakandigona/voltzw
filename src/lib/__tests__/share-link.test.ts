import { describe, expect, it } from "vitest";
import { parseShareHash, shareUrl, type SharedCalc } from "@/lib/share-link";

describe("share links", () => {
  const cases: SharedCalc[] = [
    { mode: "money", currency: "ZWG", value: 500, used: 0 },
    { mode: "money", currency: "USD", value: 17.92, used: 120 },
    { mode: "units", currency: "ZWG", value: 100, used: 0 },
    { mode: "units", currency: "USD", value: 100.5, used: 350 },
  ];
  it.each(cases)("round-trips %o", (c) => {
    expect(parseShareHash(new URL(shareUrl(c)).hash)).toEqual(c);
  });
  it("keeps the numbers in the fragment, never in the query string", () => {
    expect(new URL(shareUrl(cases[1])).search).toBe("");
  });
  it.each(["", "#main", "#zig=", "#zig=-5", "#zig=0", "#zig=1e9", "#zig=99999999999", "#usd=<b>", "#used=100"])(
    "ignores %s",
    (h) => expect(parseShareHash(h)).toBeNull(),
  );
  it("drops a bad used value but keeps the amount", () => {
    expect(parseShareHash("#zig=500&used=abc")).toEqual({ mode: "money", currency: "ZWG", value: 500, used: 0 });
  });
});
