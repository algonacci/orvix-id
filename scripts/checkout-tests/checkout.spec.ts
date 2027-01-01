import { test, expect, type Page } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
const checkout = { checkoutId: "mock-checkout", checkoutSecret: "mock-secret", amountIdr: 100000, qrisPayload: "MOCK-NON-PAYABLE-QR-FOR-UI-REVIEW", expiresAt: "2099-01-01T00:00:00Z", emailMasked: "t***@example.com" };
const storageKey = "orvix.ai-checkout.v1";
async function mock(page: Page, state: string, stored = false) {
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === "127.0.0.1") return route.continue();
    if (url.hostname === "checkout.invalid") {
      const request = route.request();
      if (request.method() === "POST" && url.pathname.endsWith("/ai-plan")) return route.fulfill({ status: 201, json: { ...checkout, expiresAt: new Date(Date.now() + 900000).toISOString() } });
      expect(request.headers()["x-checkout-secret"]).toBe(checkout.checkoutSecret);
      expect(url.search).toBe("");
      if (state === "invalid") return route.fulfill({ status: 404, json: {} });
      if (url.pathname.endsWith("/resend")) return route.fulfill({ status: 202, json: { accepted: true } });
      return route.fulfill({ json: { status: state === "qr" ? "pending" : state, expiresAt: new Date(Date.now() + 900000).toISOString(), emailMasked: checkout.emailMasked, ...(state === "fulfilled" ? { purchaseEventId: "mock-ledger", planExpiresAt: "2026-11-26T17:00:00Z" } : {}) } });
    }
    return route.abort();
  });
  if (stored) await page.addInitScript(({ checkout, storageKey, state }) => sessionStorage.setItem(storageKey, JSON.stringify(state === "missing" ? { checkoutId: checkout.checkoutId } : checkout)), { checkout, storageKey, state });
}
for (const width of [390, 1440]) {
  for (const state of ["form", "qr", "paid", "fulfilled", "expired", "failed", "invalid", "missing"]) {
    test(`${width}px ${state}`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
      await mock(page, state, !["form", "qr"].includes(state));
      await page.goto("/ai-plan");
      if (state === "qr") {
        await page.getByLabel("Email", { exact: true }).fill("test@example.com");
        await page.getByLabel("Konfirmasi email").fill("test@example.com");
        await page.getByRole("button", { name: /Bayar/ }).click();
      }
      const titles = { form: "Mulai dengan email Anda", qr: "Scan QRIS untuk membayar", paid: "Pembayaran diterima", fulfilled: "AI Plan Anda aktif", expired: "QRIS sudah kedaluwarsa", failed: "Aktivasi perlu bantuan", invalid: "Buka kembali checkout", missing: "Buka kembali checkout" };
      await expect(page.getByRole("heading", { name: titles[state] })).toBeVisible();
      await expect(page.locator("#checkout")).not.toContainText("Coding Plan");
      await expect(page.getByRole("link", { name: /Lihat Coding Plan/ })).toHaveAttribute("href", "/coding");
      await expect(page.getByRole("link", { name: /Lihat Token Plan/ })).toHaveAttribute("href", "/token-plan");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.evaluate(() => document.fonts.ready);
      await mkdir("docs/screenshots/ai-plan", { recursive: true });
      await page.screenshot({ path: `docs/screenshots/ai-plan/${width}-${state}.png`, fullPage: true });
      if (width === 390 && state === "form") {
        await expect(page.locator("main h1")).toBeInViewport();
        await expect(page.locator("#checkout-email")).toBeInViewport();
        await expect(page.locator("#checkout button")).toBeInViewport();
        const fairUse = page.getByRole("region", { name: "Batas pemakaian wajar (fair use)" });
        await expect(fairUse).toContainText("Hingga 20 juta token terhitung per hari");
        await fairUse.scrollIntoViewIfNeeded();
        await page.screenshot({ path: "docs/screenshots/ai-plan/390-landing-fair-use.png" });
      }
      if (width === 390 && state === "fulfilled") {
        const fulfilled = page.getByRole("region", { name: "AI Plan Anda aktif" });
        await expect(fulfilled).toContainText("27 November 2026 pukul 00.00 WIB");
        expect(await fulfilled.locator("p").evaluateAll((elements) => elements.every((element) => getComputedStyle(element).wordBreak === "normal"))).toBe(true);
        await fulfilled.scrollIntoViewIfNeeded();
        await page.screenshot({ path: "docs/screenshots/ai-plan/390-fulfilled-detail.png" });
      }
    });
  }
}
const android = "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const phones = {
  android,
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  instagram: `${android.replace("Pixel 7", "Pixel 7; wv")} Instagram 350.0.0.0`,
};
for (const [phone, userAgent] of Object.entries(phones)) {
  test.describe(`paying on the same phone: ${phone}`, () => {
    test.use({ userAgent, viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
    test("QR reaches the gallery without a second device", async ({ page }) => {
      await page.addInitScript(() => {
        const shared: string[] = [];
        let cancelled = false;
        Object.assign(window, { shared });
        Object.assign(navigator, { canShare: () => true, share: async ({ files }: ShareData) => {
          if (!cancelled) { cancelled = true; throw new DOMException("cancelled", "AbortError"); }
          shared.push(files![0].name);
        } });
      });
      await mock(page, "qr");
      await page.goto("/ai-plan");
      await page.getByLabel("Email", { exact: true }).fill("test@example.com");
      await page.getByLabel("Konfirmasi email").fill("test@example.com");
      await page.getByRole("button", { name: /Bayar Rp/ }).tap();
      await expect(page.getByRole("heading", { name: "Bayar QRIS dari HP ini" })).toBeInViewport();
      await expect(page.getByRole("img", { name: "QRIS pembayaran AI Plan" })).toBeInViewport({ ratio: 1 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const save = page.getByRole("button", { name: "Simpan QR" });
      if (phone === "instagram") {
        await expect(save).toHaveCount(0);
        await expect(page.locator("#checkout")).toContainText("Screenshot halaman ini");
      } else {
        await expect(save).toBeInViewport({ ratio: 1 });
      }
      await mkdir("docs/screenshots/ai-plan", { recursive: true });
      await page.locator("#checkout").screenshot({ path: `docs/screenshots/ai-plan/360-qr-${phone}.png` });
      if (phone === "android") {
        const [download] = await Promise.all([page.waitForEvent("download"), save.tap()]);
        expect(download.suggestedFilename()).toBe("qris-orvix-ai-plan.png");
        await expect(page.getByRole("status")).toContainText("QR sudah disimpan");
      }
      if (phone === "iphone") {
        await save.tap();
        await save.tap();
        await expect.poll(() => page.evaluate(() => (window as unknown as { shared: string[] }).shared)).toEqual(["qris-orvix-ai-plan.png"]);
      }
    });
  });
}
test("QR refresh restoration, paid continues polling, fulfilled Purchase is deduped", async ({ page }) => {
  let state = "pending";
  let gets = 0;
  const scriptLoadUrls: string[] = [];
  const pixelCalls: unknown[][] = [];
  await page.exposeFunction("recordPixelCall", (...args: unknown[]) => pixelCalls.push(args));
  await page.addInitScript(() => { Object.defineProperty(navigator, "webdriver", { get: () => false }); Object.defineProperty(navigator, "userAgent", { get: () => "Mozilla/5.0 Chrome/130 Safari/537.36" }); });
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === "127.0.0.1") return route.continue();
    if (url.hostname === "connect.facebook.net" && url.pathname.endsWith("/fbevents.js")) {
      const pageUrl = page.url();
      scriptLoadUrls.push(pageUrl);
      expect(new URL(pageUrl).searchParams.get("fbclid")).toBe("mock-click-id");
      expect(new URL(pageUrl).searchParams.get("utm_source")).toBe("meta");
      return route.fulfill({ contentType: "application/javascript", body: "window.fbq.queue.forEach(args => window.recordPixelCall(...args)); window.fbq.callMethod = (...args) => { window.fbq.queue.push(args); window.recordPixelCall(...args); };" });
    }
    if (url.hostname !== "checkout.invalid") return route.abort();
    if (route.request().method() === "POST") return route.fulfill({ status: 201, json: checkout });
    gets++;
    return route.fulfill({ json: { status: state, expiresAt: checkout.expiresAt, emailMasked: checkout.emailMasked, ...(state === "fulfilled" ? { purchaseEventId: "exact-ledger" } : {}) } });
  });
  await page.goto("/ai-plan?utm_source=meta&fbclid=mock-click-id");
  await expect(page).toHaveURL(/\/ai-plan\?utm_source=meta&fbclid=mock-click-id$/);
  await page.getByLabel("Email", { exact: true }).fill("test@example.com"); await page.getByLabel("Konfirmasi email").fill("test@example.com");
  await page.getByRole("button", { name: /Bayar/ }).click();
  await expect(page.getByRole("heading", { name: "Scan QRIS untuk membayar" })).toBeVisible();
  // A reload before fbevents.js has run would drop the queued event.
  await expect.poll(() => pixelCalls.some((call) => call[1] === "InitiateCheckout")).toBe(true);
  await page.reload(); await expect(page.getByRole("heading", { name: "Scan QRIS untuk membayar" })).toBeVisible();
  state = "paid"; await expect(page.getByRole("heading", { name: "Pembayaran diterima" })).toBeVisible({ timeout: 10000 });
  const count = gets;
  state = "fulfilled"; await expect(page.getByRole("heading", { name: "AI Plan Anda aktif" })).toBeVisible({ timeout: 10000 }); expect(gets).toBeGreaterThan(count);
  const queue = await page.evaluate(() => (window as unknown as { fbq: { queue: unknown[][] } }).fbq.queue);
  const purchase = queue.filter((event) => event[1] === "Purchase"); expect(purchase).toHaveLength(1); expect(purchase[0][3]).toEqual({ eventID: "exact-ledger" });
  for (const event of ["ViewContent", "InitiateCheckout", "Purchase"]) {
    await expect.poll(() => pixelCalls.filter((call) => call[1] === event).length).toBeGreaterThan(0);
    for (const call of pixelCalls.filter((call) => call[1] === event)) expect(call[2]).toMatchObject({ content_ids: ["orvix-ai-2026-10"], value: 100000, currency: "IDR" });
  }
  expect(scriptLoadUrls.length).toBeGreaterThan(0);
  const evidence = { scriptLoadUrls, pixelCalls };
  console.log("Mock Pixel evidence:", JSON.stringify(evidence));
  await mkdir("docs/screenshots/ai-plan", { recursive: true });
  await writeFile("docs/screenshots/ai-plan/pixel-evidence.json", `${JSON.stringify(evidence, null, 2)}\n`);
  expect(JSON.stringify(queue)).not.toContain("example.com");
  expect(await page.evaluate((key) => sessionStorage.getItem(key), storageKey)).toBeNull();
  await page.reload();
  // Reload can finish before the lazy page mounts and starts Pixel in its effect.
  await expect(page.locator("#checkout-email")).toBeVisible();
  await page.waitForFunction(() => window.fbq?.queue.some((call) => call[1] === "ViewContent"));
  const reloadedEvents = await page.evaluate(() => window.fbq.queue.map((event) => event[1]));
  expect(reloadedEvents).toContain("PageView");
  expect(reloadedEvents).not.toContain("Purchase");

  // Leave the AI checkout document (and its already-loaded Pixel) behind.
  await page.getByRole("link", { name: /Lihat Token Plan/ }).click();
  await expect(page.getByRole("radio", { name: "Berjangka" })).toBeVisible();
  expect(await page.evaluate(() => "fbq" in window)).toBe(false);
});

test("Token Plan switches variants by keyboard without loading checkout or Meta Pixel", async ({ page }) => {
  const requests: string[] = [];
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "webdriver", { get: () => false });
    Object.defineProperty(navigator, "userAgent", { get: () => "Mozilla/5.0 Chrome/130 Safari/537.36" });
  });
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === "127.0.0.1") return route.continue();
    requests.push(url.hostname);
    return route.abort();
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/token-plan");
  const expiring = page.getByRole("radio", { name: "Berjangka" });
  const noExpiry = page.getByRole("radio", { name: "Tanpa kedaluwarsa" });
  await expect(expiring).toBeChecked();
  await expiring.focus();
  await page.keyboard.press("ArrowRight");
  await expect(noExpiry).toBeChecked();
  const ember = page.getByRole("article").filter({ hasText: "Ember" });
  await expect(ember).toContainText("Hanya tersedia");
  await expect(ember.getByRole("link")).toHaveCount(0);
  await expect(page.getByText("12 juta token", { exact: true })).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(expiring).toBeChecked();
  await expect(page.getByText("17 juta token", { exact: true })).toBeVisible();
  await expect(ember.getByRole("link")).toHaveAttribute("href", "https://platform.orvix.id/token-plan");
  await expect(page.locator("#checkout")).toHaveCount(0);
  expect(await page.evaluate(() => "fbq" in window)).toBe(false);
  expect(requests).not.toContain("connect.facebook.net");
  expect(requests).not.toContain("checkout.invalid");
});
