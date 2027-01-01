import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import AiPlanCheckout from "@/components/AiPlanCheckout";
import { captureAttribution, checkoutKey, checkoutRequest, restoreCheckout, saveCheckout } from "@/lib/aiCheckout";
import { pixelAllowed, trackPixel } from "@/lib/aiPixel";
import { isPhone, qrSaveMode } from "@/lib/qrisImage";
const fixture = { checkoutId: "test-id", checkoutSecret: "test-secret", amountIdr: 100000, qrisPayload: "MOCK-NOT-PAYABLE", expiresAt: "2099-01-01T00:00:00Z", emailMasked: "t***@example.com" };
const response = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
beforeEach(() => { sessionStorage.clear(); vi.stubEnv("VITE_GATEWAY_URL", "https://gateway.invalid"); vi.stubEnv("VITE_META_PIXEL_ID", ""); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

describe("checkout security contract", () => {
  it("persists the latest secret, strips unknown fields, rejects missing secrets", () => {
    saveCheckout(fixture);
    saveCheckout({ ...fixture, checkoutSecret: "new-secret", ...{ email: "private@example.com", session: "not-allowed" } });
    expect(restoreCheckout().checkout?.checkoutSecret).toBe("new-secret");
    expect(sessionStorage.getItem(checkoutKey)).not.toContain("private");
    sessionStorage.setItem(checkoutKey, JSON.stringify({ checkoutId: "id" }));
    expect(restoreCheckout()).toEqual({ checkout: null, invalid: true });
    expect(sessionStorage.getItem(checkoutKey)).toBeNull();
  });
  it("uses header-only secret and omits cookies/referrer with exact response status", async () => {
    const fetch = vi.fn().mockResolvedValue(response({ accepted: true }, 202)); vi.stubGlobal("fetch", fetch);
    await checkoutRequest("/test-id/resend", "POST", undefined, fixture.checkoutSecret);
    expect(fetch).toHaveBeenCalledWith("https://gateway.invalid/checkout/ai-plan/test-id/resend", expect.objectContaining({ credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer", headers: { "X-Checkout-Secret": fixture.checkoutSecret } }));
    fetch.mockResolvedValue(response({}, 200));
    await expect(checkoutRequest("", "POST", { email: "test@example.com" })).rejects.toThrow();
  });
  it("has no gateway fallback", async () => {
    vi.stubEnv("VITE_GATEWAY_URL", ""); const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    await expect(checkoutRequest("", "POST", {})).rejects.toThrow(); expect(fetch).not.toHaveBeenCalled();
  });
  it("attribution allowlists fields and excludes raw email and source query", () => {
    history.replaceState({}, "", "/ai-plan?utm_source=meta&fbclid=click&email=private@example.com");
    const attribution = captureAttribution();
    expect(attribution).toMatchObject({ utm_source: "meta", fbclid: "click" });
    expect(JSON.stringify(attribution)).not.toContain("private");
    expect(attribution.event_source_url).toBeUndefined(); // jsdom HTTP: never send insecure source.
  });
  describe("campaign cookie fallback", () => {
    const now = Date.now();
    const stub = (value: unknown, extra = "") => vi.spyOn(document, "cookie", "get").mockReturnValue(`orvix_attr=${encodeURIComponent(JSON.stringify(value))}${extra}`);
    const stored = { v: 1, utm_source: "meta", utm_campaign: "stories", fbclid: "old-click", fbc_ts: now - 86400000, landing_path: "/", ts: now };
    it("sends the stored campaign with its real click time when the URL has none", async () => {
      history.replaceState({}, "", "/ai-plan"); stub(stored, "; _fbp=fb.1.1.2");
      const fetch = vi.fn().mockResolvedValue(response(fixture, 201)); vi.stubGlobal("fetch", fetch);
      render(<AiPlanCheckout />);
      fireEvent.change(screen.getByLabelText("Email"), { target: { value: "test@example.com" } });
      fireEvent.change(screen.getByLabelText("Konfirmasi email"), { target: { value: "test@example.com" } });
      fireEvent.click(screen.getByRole("button", { name: /Bayar/ }));
      await waitFor(() => expect(fetch).toHaveBeenCalled());
      expect(JSON.parse(fetch.mock.calls[0][1].body).attribution).toEqual({ utm_source: "meta", utm_campaign: "stories", fbclid: "old-click", fbc: `fb.1.${now - 86400000}.old-click`, fbp: "fb.1.1.2" });
    });
    it("never mixes the stored campaign into one from the URL", () => {
      history.replaceState({}, "", "/ai-plan?utm_source=google"); stub(stored);
      expect(captureAttribution()).toEqual({ utm_source: "google" });
    });
    it("keeps the most recent click between _fbc and the stored one", () => {
      history.replaceState({}, "", "/ai-plan");
      stub(stored, `; _fbc=fb.1.${now - 2 * 86400000}.older`);
      expect(captureAttribution().fbc).toBe(`fb.1.${now - 86400000}.old-click`);
      stub(stored, `; _fbc=fb.1.${now}.newer`);
      expect(captureAttribution().fbc).toBe(`fb.1.${now}.newer`);
    });
    it("ignores broken, foreign or unsafe cookie data", () => {
      history.replaceState({}, "", "/ai-plan");
      vi.spyOn(document, "cookie", "get").mockReturnValue("orvix_attr=%broken"); expect(captureAttribution()).toEqual({});
      for (const value of [null, { ...stored, v: 2 }, { v: 1, utm_source: "private@example.com", utm_term: 5, fbclid: "a\u0000b" }]) { stub(value); expect(captureAttribution()).toEqual({}); }
      stub({ ...stored, fbc_ts: now + 86400000 }); expect(captureAttribution().fbc).toBeUndefined();
      vi.spyOn(document, "cookie", "get").mockImplementation(() => { throw new DOMException("blocked", "SecurityError"); }); expect(captureAttribution()).toEqual({});
    });
  });
  it("blocks Pixel for blank configuration, other routes, automation and bots", () => {
    history.replaceState({}, "", "/ai-plan"); expect(pixelAllowed("")).toBe(false);
    history.replaceState({}, "", "/harga"); expect(pixelAllowed("123")).toBe(false);
    history.replaceState({}, "", "/ai-plan"); vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Googlebot"); expect(pixelAllowed("123")).toBe(false);
  });
  it("requires Purchase identity and deduplicates checkout across module reloads", async () => {
    history.replaceState({}, "", "/ai-plan"); vi.stubEnv("VITE_META_PIXEL_ID", "123");
    const fbq = vi.fn(); window.fbq = Object.assign(fbq, { queue: [] });
    trackPixel("Purchase", 100000, "purchase-test"); expect(fbq).not.toHaveBeenCalled();
    trackPixel("Purchase", 100000, "purchase-test", "ledger-id");
    trackPixel("Purchase", 100000, "purchase-test", "ledger-id");
    expect(fbq).toHaveBeenCalledTimes(1);
    expect(fbq).toHaveBeenCalledWith("track", "Purchase", { content_ids: ["orvix-ai-2026-10"], content_type: "product", value: 100000, currency: "IDR" }, { eventID: "ledger-id" });
    vi.resetModules();
    const reloaded = await import("@/lib/aiPixel"); reloaded.trackPixel("Purchase", 100000, "purchase-test", "ledger-id");
    expect(fbq).toHaveBeenCalledTimes(1); delete window.fbq;
  });
});

describe("saving the QR on a phone", () => {
  const android = "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/130.0.0.0 Mobile Safari/537.36";
  const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1";
  it.each([
    ["Android Chrome", android, true, "download"],
    ["Instagram on Android", android.replace("Pixel 7", "Pixel 7; wv") + " Instagram 350.0.0.0", true, "screenshot"],
    ["iPhone Safari", iphone, true, "share"],
    ["iPhone without file sharing", iphone, false, "screenshot"],
  ])("never offers a save button that does nothing: %s", (_name, userAgent, canShare, mode) => {
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue(userAgent);
    vi.stubGlobal("navigator", Object.assign(Object.create(navigator), { canShare: () => canShare }));
    expect(isPhone()).toBe(true);
    expect(qrSaveMode()).toBe(mode);
  });
});

describe("checkout UI", () => {
  it("formats fulfilled expiry in Jakarta without seconds and wraps only the email", async () => {
    saveCheckout(fixture);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response({ status: "fulfilled", expiresAt: fixture.expiresAt, emailMasked: fixture.emailMasked, planExpiresAt: "2026-11-26T17:00:00Z" })));
    render(<AiPlanCheckout />);
    await screen.findByRole("heading", { name: "AI Plan Anda aktif" });
    const expiry = screen.getByText(/AI Plan aktif sampai/);
    expect(expiry).toHaveTextContent("27 November 2026 pukul 00.00 WIB");
    expect(expiry.textContent).not.toMatch(/[:.]\d{2}\.\d{2}/);
    const email = screen.getByText(fixture.emailMasked);
    expect(email.tagName).toBe("STRONG");
    expect(email).toHaveClass("break-all");
    expect(email.parentElement).not.toHaveClass("break-all", "break-words");
  });
  it("pauses polling while hidden and resumes visible", async () => {
    saveCheckout(fixture);
    const visibility = vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
    const fetch = vi.fn().mockImplementation(() => Promise.resolve(response({ status: "pending", expiresAt: fixture.expiresAt, emailMasked: fixture.emailMasked })));
    vi.stubGlobal("fetch", fetch);
    const view = render(<AiPlanCheckout />);
    expect(fetch).not.toHaveBeenCalled();
    visibility.mockReturnValue("visible");
    await act(async () => { document.dispatchEvent(new Event("visibilitychange")); });
    expect(fetch).toHaveBeenCalled();
    const calls = fetch.mock.calls.length;
    visibility.mockReturnValue("hidden"); document.dispatchEvent(new Event("visibilitychange"));
    vi.useFakeTimers();
    await act(async () => { await vi.advanceTimersByTimeAsync(6000); });
    expect(fetch).toHaveBeenCalledTimes(calls);
    vi.useRealTimers();
    view.unmount();
  });
  it("requires matching confirmation and never opens a mismatched checkout", async () => {
    const fetch = vi.fn(); vi.stubGlobal("fetch", fetch); render(<AiPlanCheckout />);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "one@example.com" } });
    fireEvent.change(screen.getByLabelText("Konfirmasi email"), { target: { value: "two@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: /Bayar/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("harus sama"); expect(fetch).not.toHaveBeenCalled();
  });
  it.each([400, 429, 503])("shows safe POST %s errors without exposing server content", async (code) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response({ message: "account exists private@example.com" }, code)));
    render(<AiPlanCheckout />);
    for (const label of ["Email", "Konfirmasi email"]) fireEvent.change(screen.getByLabelText(label), { target: { value: "test@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: /Bayar/ }));
    expect(await screen.findByRole("alert")).not.toHaveTextContent("account exists");
    expect(sessionStorage.getItem(checkoutKey)).toBeNull();
  });
  it.each(["fulfilled", "expired", "failed", "paid"] as const)("restores and displays %s with correct storage lifecycle", async (status) => {
    saveCheckout(fixture);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response({ status, expiresAt: fixture.expiresAt, emailMasked: fixture.emailMasked })));
    render(<AiPlanCheckout />);
    const title = { fulfilled: "AI Plan Anda aktif", expired: "QRIS sudah kedaluwarsa", failed: "Aktivasi perlu bantuan", paid: "Pembayaran diterima" }[status];
    expect(await screen.findByRole("heading", { name: title })).toBeVisible();
    expect(!!sessionStorage.getItem(checkoutKey)).toBe(!["fulfilled", "expired"].includes(status));
    expect(screen.queryByRole("button", { name: /Kirim ulang/ }) !== null).toBe(status === "fulfilled");
  });
  describe("QR expired while the gateway still reports pending", () => {
    const start = Date.parse("2026-12-23T10:00:00Z");
    const stored = { ...fixture, expiresAt: new Date(start + 5_000).toISOString() };
    const reply = (status: string) => Promise.resolve(response({ status, expiresAt: stored.expiresAt, emailMasked: stored.emailMasked }));
    const advance = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
    const newQr = () => screen.queryByRole("button", { name: "Buat QR baru" });
    beforeEach(() => { vi.useFakeTimers({ now: start }); saveCheckout(stored); });
    afterEach(() => { vi.useRealTimers(); });
    it("offers a new QR only after the grace period, then replaces the old checkout", async () => {
      const fresh = { ...fixture, checkoutId: "new-id", checkoutSecret: "new-secret", expiresAt: new Date(start + 900_000).toISOString() };
      const fetch = vi.fn((_url: string, init: RequestInit) => init.method === "POST" ? Promise.resolve(response(fresh, 201)) : reply("pending"));
      vi.stubGlobal("fetch", fetch); render(<AiPlanCheckout />);
      await advance(30_000);
      expect(screen.getByRole("heading", { name: "Memeriksa pembayaran" })).toBeVisible(); expect(newQr()).toBeNull();
      await advance(10_000);
      fireEvent.click(newQr()!);
      expect(sessionStorage.getItem(checkoutKey)).toBeNull();
      for (const label of ["Email", "Konfirmasi email"]) fireEvent.change(screen.getByLabelText(label), { target: { value: "test@example.com" } });
      fetch.mockImplementation((_url, init) => init.method === "POST" ? Promise.resolve(response(fresh, 201)) : Promise.resolve(response({ status: "pending", expiresAt: fresh.expiresAt, emailMasked: fresh.emailMasked })));
      fireEvent.click(screen.getByRole("button", { name: /Bayar/ }));
      await advance(4_000);
      expect(screen.getByRole("heading", { name: "Scan QRIS untuk membayar" })).toBeVisible();
      expect(restoreCheckout().checkout?.checkoutId).toBe("new-id");
    });
    it("lets a late payment win over the new QR button", async () => {
      let status = "pending"; vi.stubGlobal("fetch", vi.fn(() => reply(status))); render(<AiPlanCheckout />);
      await advance(40_000); expect(newQr()).not.toBeNull();
      status = "paid"; await advance(4_000);
      expect(screen.getByRole("heading", { name: "Pembayaran diterima" })).toBeVisible(); expect(newQr()).toBeNull();
    });
    it("does not offer a new QR while the status cannot be confirmed", async () => {
      const fetch = vi.fn().mockImplementationOnce(() => reply("pending")).mockRejectedValue(new TypeError("offline"));
      vi.stubGlobal("fetch", fetch); render(<AiPlanCheckout />);
      await advance(120_000);
      expect(fetch.mock.calls.length).toBeGreaterThan(5); expect(newQr()).toBeNull();
    });
  });
  it("offers safe reopen on invalid/evicted secret", async () => {
    saveCheckout(fixture); vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response({}, 404))); render(<AiPlanCheckout />);
    fireEvent.click(await screen.findByRole("button", { name: "Buka kembali dengan email" }));
    expect(screen.getByLabelText("Email")).toBeVisible(); expect(sessionStorage.getItem(checkoutKey)).toBeNull();
  });
  it("resend expects 202 and stays on fulfilled", async () => {
    saveCheckout(fixture); const fetch = vi.fn().mockResolvedValueOnce(response({ status: "fulfilled", expiresAt: fixture.expiresAt, emailMasked: fixture.emailMasked })).mockResolvedValueOnce(response({ accepted: true }, 202)); vi.stubGlobal("fetch", fetch);
    render(<AiPlanCheckout />); fireEvent.click(await screen.findByRole("button", { name: /Kirim ulang/ }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("dikirim ulang"));
    expect(fetch).toHaveBeenLastCalledWith(expect.stringContaining("/resend"), expect.objectContaining({ headers: { "X-Checkout-Secret": fixture.checkoutSecret } }));
  });
});
