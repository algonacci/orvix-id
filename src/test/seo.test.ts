// `bun run build` is an explicit prerequisite: never silently skip missing/stale dist.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { JSDOM } from "jsdom";
import { getPrerenderPaths, ROOT, SITE, wilayahPaths } from "../../scripts/routes.mjs";
import { getMetadata, metadata, wilayahMetadata, wilayahSnapshot } from "../../scripts/seo-metadata.mjs";
import { htmlFile, verifyHtml, verifyStatic } from "../../scripts/verify-static.mjs";
import { aiPlan, allPlans, formatIdr, formatNumber, formatTokens, formatValidity, pricingCopy, tokenPlans, uncensoredPlans } from "@/data/pricing";
import { faqs, pricingFaqs } from "@/data/siteContent";
import { apiCatalog, apiStore } from "@/data/products";
import { aiPlanFaqs, tokenPlanFaqs, uncensoredPlanFaqs } from "@/data/plans";

describe("serialized production HTML (run build first)", () => {
  it("has fresh complete route output, unique tags, canonical aliases, sitemap and valid schema", async () => {
    expect(await verifyStatic()).toBe(getPrerenderPaths().length);
  }, 120000);
  it.each(["/", "/ai-gateway"])("keeps core guides discoverable without JavaScript on %s", (path) => {
    const dom = new JSDOM(readFileSync(htmlFile(path), "utf8"));
    const links = Array.from(dom.window.document.querySelectorAll('section[aria-labelledby="guides-title"] li a')) as Element[];
    const hrefs = links.map((link) => link.getAttribute("href"));
    expect(hrefs).toEqual(expect.arrayContaining([
      "/blog/apa-itu-ai-gateway",
      "/blog/token-ai-murah",
      "/blog/opencode-api-orvix",
    ]));
    expect(new Set(hrefs).size).toBe(hrefs.length);
    dom.window.close();
  });
  it("WIL-PAGE-005: wilayah pages are canonical, indexable and sitemap lastmod uses the snapshot date", () => {
    const sitemapDom = new JSDOM(readFileSync(join(ROOT, "dist/sitemap.xml"), "utf8"), { contentType: "text/xml" });
    const entries = Array.from(sitemapDom.window.document.querySelectorAll("url") as NodeListOf<Element>).map((node) => ({
      loc: node.querySelector("loc")?.textContent ?? "",
      lastmod: node.querySelector("lastmod")?.textContent ?? "",
    }));
    sitemapDom.window.close();
    const counts = new Map<string, number>();
    for (const entry of entries) counts.set(entry.loc, (counts.get(entry.loc) ?? 0) + 1);
    expect(counts.size).toBe(entries.length);
    const byLoc = new Map(entries.map((entry) => [entry.loc, entry]));
    for (const path of wilayahPaths) {
      const loc = `${SITE}${path}`;
      expect(counts.get(loc), `${path} sitemap count`).toBe(1);
      expect(byLoc.get(loc)!.lastmod, `${path} lastmod`).toBe(wilayahSnapshot.meta.snapshotDate);
      const html = readFileSync(htmlFile(path), "utf8");
      expect(html, `${path} canonical`).toContain(`<link rel="canonical" href="${loc}"`);
      expect(html, `${path} robots`).not.toMatch(/<meta[^>]*name="robots"[^>]*noindex/i);
      expect(html, `${path} indexable`).toContain('content="index, follow, max-image-preview:large, max-snippet:-1"');
    }
  }, 60000);
  it("WIL-PAGE-009: title and description stay within limits and are unique site-wide", () => {
    const titles = new Map<string, string>();
    const descriptions = new Map<string, string>();
    for (const [path, meta] of Object.entries(metadata) as [string, { title: string; description: string }][]) {
      expect(meta.title.length, `${path} title length`).toBeLessThanOrEqual(60);
      expect(meta.title.length, `${path} title empty`).toBeGreaterThan(0);
      expect(meta.description.length, `${path} description length`).toBeLessThanOrEqual(155);
      expect(meta.description.length, `${path} description empty`).toBeGreaterThan(0);
      expect(titles.has(meta.title), `${path} duplicate title`).toBe(false);
      expect(descriptions.has(meta.description), `${path} duplicate description`).toBe(false);
      titles.set(meta.title, path);
      descriptions.set(meta.description, path);
    }
    expect(Object.keys(wilayahMetadata).sort()).toEqual(wilayahPaths.slice().sort());
  });
  it("sitemap contains every wilayah route exactly once", () => {
    const sitemapDom = new JSDOM(readFileSync(join(ROOT, "dist/sitemap.xml"), "utf8"), { contentType: "text/xml" });
    const locs = Array.from(sitemapDom.window.document.querySelectorAll("loc") as NodeListOf<Element>).map((node) => node.textContent ?? "");
    sitemapDom.window.close();
    for (const path of wilayahPaths) expect(locs.filter((loc) => loc === `${SITE}${path}`)).toHaveLength(1);
  });
  it("keeps the shared layout aligned with home and free of global schema", () => {
    // No SPA shell anymore: check the built home page and that the layout itself carries no schema.
    const dom = new JSDOM(readFileSync(htmlFile("/"), "utf8"));
    const doc = dom.window.document;
    expect(doc.title).toBe(getMetadata("/").title);
    for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) expect(doc.querySelector(selector)?.getAttribute("content")).toBe(getMetadata("/").description);
    expect(readFileSync(join(ROOT, "src/layouts/BaseLayout.astro"), "utf8")).not.toContain("ld+json");
    dom.window.close();
  });
  it("captures attribution on every page and ships React and the Pixel only to /ai-plan", () => {
    const asset = (src: string, seen = new Set<string>()): string => {
      if (seen.has(src)) return "";
      seen.add(src);
      const code = readFileSync(join(ROOT, "dist", src), "utf8");
      return [code, ...[...code.matchAll(/(?:from|import)\s*["']\.\/([^"']+\.js)["']/g)].map((match) => asset(`/_astro/${match[1]}`, seen))].join("\n");
    };
    for (const path of getPrerenderPaths()) {
      const html = readFileSync(htmlFile(path), "utf8");
      const scripts = [...html.matchAll(/<script type="module" src="([^"]+)"/g)].map((match) => asset(match[1]));
      const islands = [...html.matchAll(/<astro-island[^>]*component-url="([^"]+)"[^>]*renderer-url="([^"]+)"/g)].flatMap((match) => [asset(match[1]), asset(match[2])]);
      expect(scripts.some((code) => code.includes("orvix_attr=")), `${path} attribution`).toBe(true);
      const shipped = [...scripts, ...islands].join("\n");
      if (path === "/ai-plan") {
        expect(islands.length, path).toBe(2);
        expect(shipped).toContain("connect.facebook.net/en_US/fbevents.js");
      } else {
        expect(islands, `${path} islands`).toHaveLength(0);
        expect(shipped, `${path} React`).not.toMatch(/react\.(production|development)|__SECRET_INTERNALS|createRoot/);
        expect(shipped, `${path} Pixel`).not.toContain("fbevents");
      }
    }
  }, 60000);
  it("rejects duplicate fallback metadata and broken offer currency", () => {
    const html = readFileSync(htmlFile("/harga"), "utf8");
    expect(() => verifyHtml(html.replace("</head>", '<meta property="og:image" content="stale.jpg"></head>'), "/harga")).toThrow();
    expect(() => verifyHtml(html.replace('"priceCurrency":"IDR"', '"priceCurrency":"USD"'), "/harga")).toThrow();
  });
  it.each([
    ["/harga", allPlans],
    ["/token-plan", tokenPlans],
    ["/ai-plan", [aiPlan]],
    ["/uncensored-plan", uncensoredPlans],
  ] as const)("matches %s plan prices, variants, validity and fair use to source data", (path, plans) => {
    const html = readFileSync(htmlFile(path), "utf8");
    const graph = verifyHtml(html, path);
    const dom = new JSDOM(html);
    const main = dom.window.document.querySelector("main");
    expect(main.querySelectorAll("h1")).toHaveLength(1);
    if (path === "/ai-plan") expect(main.textContent).not.toMatch(/unlimited|\b\d+\+?\s+model\b/i);
    const text = main.textContent;
    dom.window.close();
    const products = graph.filter((node) => node["@type"] === "Product");
    expect(products.map((product) => product.name)).toEqual(plans.map((plan) => plan.name));
    for (const plan of plans) {
      expect(text).toContain(formatIdr(plan.priceIdr));
      const product = products.find((product) => product.name === plan.name);
      const variants = tokenPlans.find((token) => token.id === plan.id)?.variants ?? [plan];
      expect(product.offers).toHaveLength(variants.length);
      variants.forEach((variant, index) => {
        const offer = product.offers[index];
        expect(offer.price).toBe(plan.priceIdr);
        expect(offer.priceCurrency).toBe("IDR");
        expect(offer.url).toBe(plan.platformUrl);
        expect(offer.description).toContain(formatValidity(variant.validityDays));
        if (variant.tokens !== null) expect(offer.description).toContain(formatTokens(variant.tokens));
        if (plan.credits !== null) expect(offer.description).toContain(`${formatNumber(plan.credits)} kredit`);
        if (plan.id === aiPlan.id) {
          expect(offer.description).toContain(pricingCopy.fairUse);
          expect(offer.description).toContain(aiPlan.lineupNote);
        }
      });
    }
  });
  it.each([["/", faqs], ["/harga", pricingFaqs], ["/ai-plan", aiPlanFaqs], ["/token-plan", tokenPlanFaqs], ["/uncensored-plan", uncensoredPlanFaqs]] as const)("matches %s FAQ schema to the visible data contract", (path, data) => {
    const graph = verifyHtml(readFileSync(htmlFile(path), "utf8"), path);
    expect(graph.find((node) => node["@type"] === "FAQPage").mainEntity).toEqual(data.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })));
  });
});

describe("API Store offer markup", () => {
  it.each(apiCatalog)("matches $name to its page and billing unit", (api) => {
    const html = readFileSync(htmlFile(api.path), "utf8");
    const graph = verifyHtml(html, api.path);
    const products = graph.filter((node) => node["@type"] === "Product");
    expect(graph.find((node) => node["@type"] === "BreadcrumbList").itemListElement[1].item).toBe("https://orvix.id/api-store");
    expect(products).toHaveLength(api.group === "document" ? 1 : 0);
    if (api.group === "document") {
      expect(products[0].name).toBe(api.name);
      expect(products[0].offers).toEqual([expect.objectContaining({
        price: api.priceIdr, priceCurrency: "IDR", url: api.platformUrl, description: apiStore.priceLabel,
      })]);
    }
  });
});
