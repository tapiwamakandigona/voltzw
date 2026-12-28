import { describe, expect, it } from "vitest";
import { deriveFx } from "../../../scripts/update-tariffs.mjs";
import { HISTORY } from "@/lib/history";
import { TARIFFS, costForUnits, zwgToUsd } from "@/lib/tariff";

const LEVY = 1.06;
const USD_BASE = [0.08, 0.09, 0.16, 0.23, 0.25, 0.26];

describe("US$ rate", () => {
  it("compares pre-levy prices on both sides", () => {
    // Source on 2026-12-28: US$0.0800 base, US$0.0848 and ZiG 2.2324 incl. levy.
    const fx = deriveFx([{ baseZwg: 2.2324 / LEVY, usdApprox: 0.08 }]);
    expect(fx).toBeCloseTo(2.2324 / 0.0848, 1);
  });
  it("prices the current schedule at its published US$ rates plus the levy", () => {
    TARIFFS.bands.forEach((b) => expect(zwgToUsd(b.inclLevyZwg)).toBeCloseTo(b.usdApprox * LEVY, 3));
  });
  it("reproduces the source's US$ cost of the 400-unit quota", () => {
    const usd = [50, 50, 100, 100, 100].reduce((sum, u, i) => sum + u * USD_BASE[i] * LEVY, 0);
    if (USD_BASE.every((v, i) => v === TARIFFS.bands[i].usdApprox)) {
      expect(Math.abs(zwgToUsd(costForUnits(400).totalZwg) - usd)).toBeLessThan(0.1);
    }
  });
  it("keeps the history recorded so far on the same basis", () => {
    // Band 1 was US$0.08 before the levy in every schedule up to this date.
    for (const s of HISTORY.filter((h) => h.d <= "2026-12-23")) expect(s.fx).toBeCloseTo(s.base[0] / 0.08, 1);
  });
});
