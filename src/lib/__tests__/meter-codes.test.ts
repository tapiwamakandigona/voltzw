import { expect, it } from "vitest";
import { METER_BRANDS, METER_CODES } from "@/data/meter-codes";

it("has one code slot per brand on every row", () => {
  for (const row of METER_CODES) expect(row.codes).toHaveLength(METER_BRANDS.length);
});
