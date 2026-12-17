// build:static is an explicit prerequisite: never silently skip missing/stale dist.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { JSDOM } from "jsdom";
import { getPrerenderPaths, ROOT } from "../../scripts/routes.mjs";
import { getMetadata } from "../../scripts/seo-metadata.mjs";
import { htmlFile, verifyHtml, verifyStatic } from "../../scripts/verify-static.mjs";
import { aiPlan, allPlans, formatIdr, formatNumber, formatTokens, formatValidity, pricingCopy, tokenPlans } from "@/data/pricing";
import { faqs, pricingFaqs } from "@/data/siteContent";
import { apiCatalog, apiStore } from "@/data/products";
import { aiPlanFaqs, tokenPlanFaqs } from "@/data/plans";

describe("serialized production HTML (run build:static first)", () => {
  it("has fresh complete route output, unique tags, canonical aliases, sitemap and valid schema", () => {
    expect(verifyStatic()).toBe(getPrerenderPaths().length);
  });
  it.each(["/", "/ai-gateway"])("keeps core guides discoverable without JavaScript on %s", (path) => {
    const dom = new JSDOM(readFileSync(htmlFile(path), "utf8"));
    const links = dom.window.document.querySelectorAll('section[aria-labelledby="guides-title"] li a');
    const hrefs = Array.from(links, (link) => link.getAttribute("href"));
    expect(hrefs).toEqual(expect.arrayContaining([
      "/blog/apa-itu-ai-gateway",
      "/blog/token-ai-murah",
      "/blog/opencode-api-orvix",
    ]));
    expect(new Set(hrefs).size).toBe(hrefs.length);
    dom.window.close();
  });
  it("keeps the source fallback aligned with home and free of global schema", () => {
    const dom = new JSDOM(readFileSync(join(ROOT, "index.html"), "utf8"));
    const doc = dom.window.document;
    expect(doc.title).toBe(getMetadata("/").title);
    for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) expect(doc.querySelector(selector)?.getAttribute("content")).toBe(getMetadata("/").description);
    expect(doc.querySelectorAll('script[type="application/ld+json"]')).toHaveLength(0);
    dom.window.close();
  });
  it("rejects duplicate fallback metadata and broken offer currency", () => {
    const html = readFileSync(htmlFile("/harga"), "utf8");
    expect(() => verifyHtml(html.replace("</head>", '<meta property="og:image" content="stale.jpg"></head>'), "/harga")).toThrow();
    expect(() => verifyHtml(html.replace('"priceCurrency":"IDR"', '"priceCurrency":"USD"'), "/harga")).toThrow();
  });
  it.each([
    ["/harga", allPlans],
    ["/token-plan", tokenPlans],
    ["/ai-plan", [aiPlan]],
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
  it.each([["/", faqs], ["/harga", pricingFaqs], ["/ai-plan", aiPlanFaqs], ["/token-plan", tokenPlanFaqs]] as const)("matches %s FAQ schema to the visible data contract", (path, data) => {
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
