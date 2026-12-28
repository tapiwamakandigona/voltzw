import { describe, expect, it } from "vitest";
import { BANDS, fmtChange, shortBandLabel } from "@/lib/tariff";

describe("compact table labels", () => {
  it("names every band without the word units", () => {
    expect(BANDS.map(shortBandLabel)).toEqual(["1–50", "51–100", "101–200", "201–300", "301–400", "400+"]);
  });
});

describe("fmtChange", () => {
  it.each([[-0.04, "-0.04%"], [0.05, "+0.05%"], [-0.26, "-0.3%"], [12.34, "+12.3%"], [0, "+0.00%"]])("%d -> %s", (n, s) => {
    expect(fmtChange(n)).toBe(s);
  });
});
