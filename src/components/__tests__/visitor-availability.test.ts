import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { canBuy, fetchHealth, resetHealthCache, resolveHealth, setApiForTest } from "../payment-mode";

describe("unavailable vending service", () => {
  beforeEach(() => {
    resetHealthCache();
    setApiForTest("https://api.example.com");
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    resetHealthCache();
    setApiForTest("");
  });

  it("keeps purchases closed when health is missing or invalid", () => {
    for (const response of [null, {}, { paymentMode: "unknown", configured: true }]) {
      const health = resolveHealth(response);
      expect(health.available).toBe(false);
      expect(health.loading).toBe(false);
      expect(canBuy(health)).toBe(false);
      expect(health.mode).toBe("coming_soon");
    }
  });

  it("does not treat a resource-limit response as an open semi-auto shop", async () => {
    const json = vi.fn();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 402, json }));
    const health = resolveHealth(await fetchHealth());
    expect(health.available).toBe(false);
    expect(canBuy(health)).toBe(false);
    expect(json).not.toHaveBeenCalled();
  });

  it("bounds the health request and handles aborts without opening checkout", async () => {
    const fetch = vi.fn().mockRejectedValue(new DOMException("Timed out", "TimeoutError"));
    vi.stubGlobal("fetch", fetch);
    expect(resolveHealth(await fetchHealth()).available).toBe(false);
    expect(fetch.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
  });

  it("allows a reachable coming-soon service without allowing purchases", () => {
    const health = resolveHealth({ paymentMode: "coming_soon", configured: false });
    expect(health.available).toBe(true);
    expect(canBuy(health)).toBe(false);
  });

  it("requires a completed live health check even for semi-auto mode", () => {
    expect(canBuy({ mode: "semi_auto", configured: false, available: false })).toBe(false);
    expect(canBuy({ mode: "semi_auto", configured: false, available: true, loading: true })).toBe(false);
    expect(canBuy(resolveHealth({ paymentMode: "semi_auto", configured: false }))).toBe(true);
  });

  it("only displays finite non-negative fees supplied by the service", () => {
    for (const feePct of [-1, NaN, Infinity]) {
      expect(resolveHealth({ paymentMode: "paynow", feePct }).feePct).toBeNull();
    }
    expect(resolveHealth({ paymentMode: "paynow", feePct: 5 }).feePct).toBe(5);
  });
});
