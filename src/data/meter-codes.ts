/** Keypad codes for ZETDC prepaid meters, by brand. Checked 2026-12-28. Every
 *  code here appears in at least two independent published lists (Network Bees,
 *  Zimpricecheck, iHarare, PowerPek, meter maker documents). `null` means we
 *  could not confirm one. None of this is a ZETDC publication; the page says so. */
export const METER_BRANDS = ["Hexing", "Landis & Gyr", "Itron", "Inhemeter (older)", "Inhemeter (newer)"] as const;

export type MeterCode = { shows: string; codes: (string | null)[] };

export const METER_CODES: MeterCode[] = [
  { shows: "Units left (balance)", codes: ["801", "i002", null, null, null] },
  { shows: "Used today", codes: ["800", "i006", "079", "081", "E820"] },
  { shows: "Used yesterday", codes: ["813", "i007", "080", "082", "E8201"] },
];
