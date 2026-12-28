"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BoltIcon } from "@/components/icons";
import { readLastOrderRef } from "@/components/buy-helpers";
import { API } from "@/components/payment-mode";

type StatusResp = {
  ok: boolean;
  status?: "pending" | "processing" | "delivered" | "vend_failed" | "cancelled";
  token?: string;
  units?: number;
  meter?: string;
  error?: string;
};

/** Consecutive failed status checks (5 s apart) before we stop and say so. */
const MAX_STATUS_FAILURES = 4;

function formatToken(t: string) {
  const digits = t.replace(/\D/g, "");
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim() || t;
}

/** Support mailto with the purchase reference prefilled (B11 — same address
 *  as the footer; do not change the email until it has a real mailbox). */
function supportHref(ref: string | null) {
  const r = ref || "unknown";
  return `mailto:silentics.org@gmail.com?subject=${encodeURIComponent(`VoltZW purchase ${r}`)}&body=${encodeURIComponent(
    `Hi, I need help with my token purchase. Reference: ${r}`
  )}`;
}

export default function TokenStatus() {
  const [state, setState] = useState<StatusResp | null>(null);
  const [noRef, setNoRef] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [copied, setCopied] = useState(false);
  const [ref, setRef] = useState<string | null>(null);
  const tries = useRef(0);
  const failures = useRef(0);

  useEffect(() => {
    // CONTRACT-3: the host's trailing-slash redirect can drop the query
    // string, so fall back to the ref persisted before the payment handoff.
    const orderRef =
      new URLSearchParams(window.location.search).get("ref") || readLastOrderRef();
    let stop = false;
    if (!orderRef) {
      const t = setTimeout(() => setNoRef(true), 0);
      return () => clearTimeout(t);
    }
    // Deferred like setNoRef above — the page is statically prerendered and
    // the lint bans synchronous setState inside effects.
    const refTimer = setTimeout(() => setRef(orderRef), 0);

    async function poll() {
      if (stop) return;
      if (!API) {
        setUnavailable(true);
        return;
      }
      tries.current += 1;
      try {
        const res = await fetch(`${API}/status?ref=${encodeURIComponent(orderRef!)}`);
        if (res.status === 404) { setNotFound(true); return; }
        if (!res.ok) throw new Error(`status ${res.status}`);
        const data = (await res.json()) as StatusResp;
        if (stop) return;
        failures.current = 0;
        setState(data);
        if (data.status === "delivered" || data.status === "vend_failed" || data.status === "cancelled") return;
      } catch {
        // One dropped request on mobile data must not end the wait for a paid
        // token: keep polling, and only give up after repeated failures.
        if (stop) return;
        failures.current += 1;
        if (failures.current >= MAX_STATUS_FAILURES) { setUnavailable(true); return; }
      }
      if (tries.current < 60) setTimeout(poll, 5000);
      else setTimedOut(true);
    }
    poll();
    return () => { stop = true; clearTimeout(refTimer); };
  }, []);

  async function copy() {
    if (!state?.token) return;
    try {
      await navigator.clipboard.writeText(state.token.replace(/\D/g, ""));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* ignore */ }
  }

  if (noRef) {
    return (
      <div className="rounded-xl border border-line bg-card p-8 text-center">
        <p className="font-display text-lg font-semibold">No purchase reference found</p>
        <p className="mt-2 text-sm text-dim">
          Start a purchase from the <Link href="/buy/" className="text-volt-deep underline">buy page</Link>.
        </p>
      </div>
    );
  }

  if (unavailable) {
    return (
      <div role="status" className="rounded-xl border border-line bg-card p-8 text-center">
        <p className="font-display text-lg font-semibold">Purchase status is unavailable</p>
        <p className="mt-2 text-sm text-dim">
          We cannot check your purchase right now. This does not mean your payment failed.
          Keep your reference and do not pay again.
        </p>
        {ref && <p className="mt-3 break-all font-mono text-sm">Reference: {ref}</p>}
        <p className="mt-3 text-sm">
          <a href={supportHref(ref)} className="font-medium text-volt-deep underline">
            Contact support with this reference
          </a>
        </p>
        <button onClick={() => window.location.reload()} className="mt-5 rounded-lg bg-ink px-6 py-2.5 font-display font-semibold text-white">
          Check again
        </button>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="rounded-xl border border-line bg-card p-8 text-center">
        <p className="font-display text-lg font-semibold">Purchase not found</p>
        <p className="mt-2 text-sm text-dim">
          We couldn&apos;t find a purchase with that reference. Check the link from your
          payment, or start a new purchase from the <Link href="/buy/" className="text-volt-deep underline">buy page</Link>.
        </p>
        <p className="mt-3 text-sm">
          Sure you paid?{" "}
          <a href={supportHref(ref)} className="font-medium text-volt-deep underline">
            Contact support with this reference
          </a>{" "}
          and we&apos;ll track it down.
        </p>
      </div>
    );
  }

  if (timedOut) {
    return (
      <div className="rounded-xl border border-line bg-card p-8 text-center">
        <p className="font-display text-lg font-semibold">This is taking longer than usual</p>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-dim">
          Your payment may still be processing. Refresh this page in a few minutes — if you
          paid, your token will also arrive by SMS. If nothing arrives,{" "}
          <a href={supportHref(ref)} className="font-medium text-volt-deep underline">
            contact support with this reference
          </a>{" "}
          and we&apos;ll sort it out.
        </p>
        <button onClick={() => window.location.reload()} className="mt-5 rounded-lg bg-ink px-6 py-2.5 font-display font-semibold text-white transition hover:bg-ink/85">
          Refresh now
        </button>
      </div>
    );
  }

  const status = state?.status;

  if (status === "delivered" && state?.token) {
    return (
      <div aria-live="polite" className="animate-rise rounded-xl border border-volt/50 bg-card p-8 text-center shadow-sm">
        <p className="text-sm font-medium uppercase tracking-wider text-volt-deep">
          Token delivered
          <BoltIcon className="ml-1 inline-block h-4 w-4 -translate-y-px align-middle" />
        </p>
        <p className="mt-4 select-all font-mono text-2xl font-bold tracking-wider sm:text-3xl">
          {/* Groups of four stay whole when the line wraps, as on the meter slip. */}
          {formatToken(state.token).split(" ").map((group, i) => (
            <span key={i}>{i > 0 && " "}<span className="whitespace-nowrap">{group}</span></span>
          ))}
        </p>
        {typeof state.units === "number" && state.units > 0 && (
          <p className="mt-3 text-sm text-dim">
            {state.units.toFixed(1)} kWh for meter <span className="font-mono">{state.meter}</span>
          </p>
        )}
        <button
          onClick={copy}
          className="mt-6 rounded-lg bg-ink px-6 py-2.5 font-display font-semibold text-white transition hover:bg-ink/85"
        >
          {copied ? "Copied ✓" : "Copy token"}
        </button>
        <p className="mt-4 text-xs text-dim">
          We also sent it by SMS. Enter the 20 digits on your meter keypad.
        </p>
      </div>
    );
  }

  if (status === "vend_failed") {
    return (
      <div className="rounded-xl border border-danger-border bg-card p-8 text-center">
        <p className="font-display text-lg font-semibold">Payment received — token delayed</p>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-dim">
          Your payment went through but ZETDC&apos;s vending platform didn&apos;t issue the token
          immediately. Do not pay again. The token will be sent by SMS once it is issued.
        </p>
        {ref && <p className="mt-3 break-all font-mono text-sm">Reference: {ref}</p>}
        <p className="mt-3 text-sm">
          Still waiting?{" "}
          <a href={supportHref(ref)} className="font-medium text-volt-deep underline">
            Contact support with this reference
          </a>
        </p>
      </div>
    );
  }

  if (status === "cancelled") {
    return (
      <div className="rounded-xl border border-line bg-card p-8 text-center">
        <p className="font-display text-lg font-semibold">Payment cancelled</p>
        <p className="mt-2 text-sm text-dim">
          No money moved. <Link href="/buy/" className="text-volt-deep underline">Try again</Link> whenever you&apos;re ready.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-line bg-card p-8 text-center">
      <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-line border-t-volt" />
      <p className="mt-4 font-display text-lg font-semibold">
        {status === "processing" ? "Generating your token…" : "Waiting for payment confirmation…"}
      </p>
      <p className="mt-2 text-sm text-dim">
        This page updates automatically. If you already paid, do not pay again.
      </p>
      {ref && <p className="mt-3 break-all font-mono text-xs text-dim">Reference: {ref}</p>}
    </div>
  );
}
