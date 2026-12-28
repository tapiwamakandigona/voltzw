/** A calculator result as a link, so a forwarded WhatsApp message opens on the
 *  same numbers. The state lives in the URL fragment (#zig=500&used=100), which
 *  browsers never send to a server, so what people type still stays with them. */

export type SharedCalc = {
  mode: "money" | "units";
  currency: "ZWG" | "USD";
  value: number;
  used: number;
};

const SITE = "https://zesa.tapiwa.me/";
const MAX = 1_000_000_000; // matches MAX_INPUT in lib/tariff

const num = (raw: string | null): number | null => {
  if (raw === null || !/^\d+(\.\d+)?$/.test(raw)) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n <= MAX ? n : null;
};

export function shareUrl(c: SharedCalc): string {
  const p = new URLSearchParams();
  if (c.mode === "units") {
    p.set("units", String(c.value));
    if (c.currency === "USD") p.set("in", "usd");
  } else {
    p.set(c.currency === "USD" ? "usd" : "zig", String(c.value));
  }
  if (c.used > 0) p.set("used", String(c.used));
  return `${SITE}#${p}`;
}

/** Read a shared result back; null for any other fragment (e.g. "#main"). */
export function parseShareHash(hash: string): SharedCalc | null {
  const p = new URLSearchParams(hash.replace(/^#/, ""));
  const used = num(p.get("used")) ?? 0;
  const units = num(p.get("units"));
  if (units) return { mode: "units", currency: p.get("in") === "usd" ? "USD" : "ZWG", value: units, used };
  const usd = num(p.get("usd"));
  if (usd) return { mode: "money", currency: "USD", value: usd, used };
  const zig = num(p.get("zig"));
  if (zig) return { mode: "money", currency: "ZWG", value: zig, used };
  return null;
}
