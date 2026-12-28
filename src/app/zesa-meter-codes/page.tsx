import type { Metadata } from "next";
import Link from "next/link";
import { METER_BRANDS, METER_CODES } from "@/data/meter-codes";
import { breadcrumb, jsonLdProps, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta(
  "ZESA Meter Codes: Check Your Balance on a Prepaid Meter",
  "Which code shows your remaining ZESA units? 801 on Hexing, i002 on Landis & Gyr. Plus the codes for units used today and yesterday, by meter brand.",
  "/zesa-meter-codes/",
);

const linkCls = "font-semibold text-ink underline hover:text-volt-deep";

const faqs = [
  {
    q: "How do I check my ZESA units on a Hexing meter?",
    a: "Type 801 on the keypad and press the Enter key. The screen shows the units you have left.",
  },
  {
    q: "How do I check my ZESA units on a Landis & Gyr meter?",
    a: "Press the i key, then 002, and confirm. Some lists write the same code as i002.",
  },
  {
    q: "Which meter do I have?",
    a: "Look for the brand name printed on the meter itself.",
  },
];

const jsonLd = [
  breadcrumb([["ZESA meter codes", "/zesa-meter-codes/"]]),
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  },
];

export default function MeterCodesPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdProps(...jsonLd)} />
      <section className="border-b border-line bg-ink text-white">
        <div className="container-page py-8 sm:py-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-volt">Prepaid meter keypad codes</p>
          <h1 className="font-display mt-3 text-3xl font-bold sm:text-4xl">
            Check your ZESA balance on the meter<span aria-hidden className="text-volt">.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-white/70">
            Find the brand printed on your meter, type the code on its keypad and press Enter.
          </p>
        </div>
      </section>

      <section className="container-page mt-8 max-w-4xl">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {METER_BRANDS.map((brand, i) => (
            <div key={brand} className="rounded-2xl border border-line bg-card p-5 shadow-sm">
              <h2 className="font-display text-lg font-bold">{brand}</h2>
              <dl className="mt-3 divide-y divide-line text-sm">
                {METER_CODES.map((row) => (
                  <div key={row.shows} className="flex items-baseline justify-between gap-3 py-2">
                    <dt className="text-dim">{row.shows}</dt>
                    <dd className={row.codes[i] ? "font-mono text-lg font-bold" : "text-xs text-dim"}>
                      {row.codes[i] ?? "No confirmed code"}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-dim">
          Checked on 28 December 2026 against published code lists and meter documents. ZETDC does not publish this list
          itself, so if a code shows nothing on your meter, call the ZETDC contact centre on{" "}
          <a href="tel:08688003485" className={linkCls}>0868 800 3485</a>.
        </p>
      </section>

      <section className="container-page mt-12 max-w-4xl">
        <h2 className="font-display text-2xl font-bold">Common questions</h2>
        <dl className="mt-4 divide-y divide-line rounded-2xl border border-line bg-card">
          {faqs.map((f) => (
            <div key={f.q} className="p-5">
              <dt className="font-display font-semibold">{f.q}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-dim">{f.a}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-sm text-dim">
          Running low? <Link href="/" className={linkCls}>See how many units your money buys</Link>, or{" "}
          <Link href="/retrieve-zesa-token/" className={linkCls}>find a token that never arrived</Link>.
        </p>
      </section>
    </>
  );
}
