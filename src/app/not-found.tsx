import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="container-page py-14 sm:py-20">
      <h1 className="font-display text-3xl font-bold sm:text-4xl">
        Page not found<span aria-hidden className="text-volt-deep">.</span>
      </h1>
      <p className="mt-3 max-w-xl text-dim">
        The link may be old or mistyped. These are the pages most people are looking for.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/" className="inline-flex min-h-11 items-center rounded-lg bg-volt px-5 font-semibold text-ink transition hover:bg-volt/80">
          Open the calculator
        </Link>
        <Link href="/retrieve-zesa-token/" className="inline-flex min-h-11 items-center rounded-lg border border-line bg-card px-5 font-semibold transition hover:border-volt-deep">
          Retrieve a lost token
        </Link>
        <Link href="/zesa-tariffs/" className="inline-flex min-h-11 items-center rounded-lg border border-line bg-card px-5 font-semibold transition hover:border-volt-deep">
          Current tariffs
        </Link>
      </div>
    </section>
  );
}
