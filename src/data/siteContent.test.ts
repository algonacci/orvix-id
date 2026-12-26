import { describe, expect, it } from "vitest";
import { getAllPages } from "../../scripts/routes.mjs";
import { getMetadata } from "../../scripts/seo-metadata.mjs";
import { extractions, requestExamples } from "./apiExamples";
import { aiPlan, apiStorePricing, allPlans, codingPlan, formatIdr, formatTokens, imageCredits, lastVerified, lowestPaidProductPriceIdr, modelCount, pricingCopy, startingPriceIdr, startingPriceScope, tokenPlans, uncensoredPlans } from "./pricing";
import { apiCatalog, apiStore, dataApis, documentApis, billing, gatewayExamples, heroBadges, heroProducts, liveProducts, platformProducts, roadmapProducts } from "./products";
import { apiStorePrivacyPath, heroContent, heroMetrics, orvixOne } from "./siteContent";
import { aiIntro, aiPlanFaqs, aiSteps, aiUseCases, fairUseLimits, planComparison, tokenIntro, tokenPlanFaqs } from "./plans";
import { getPrerenderPaths } from "../../scripts/routes.mjs";

describe("public product contract", () => {
  it("links every live product and billing to its matching platform page", () => {
    const expectedPaths = {
      "ai-gateway": "/models", "token-plan": "/token-plan", "ai-plan": "/token-plan",
      "coding-plan": "/coding", "image-credits": "/image-credits", "api-store": "/api-store", domain: "/domains",
    };
    expect(liveProducts.map((product) => product.id).sort()).toEqual(Object.keys(expectedPaths).sort());
    for (const product of liveProducts) {
      const url = new URL(product.platformUrl);
      expect(url.origin).toBe("https://platform.orvix.id");
      expect(url.pathname).toBe(expectedPaths[product.id as keyof typeof expectedPaths]);
    }
    expect(billing.platformUrl).toBe("https://platform.orvix.id/balance");
  });

  it("keeps every roadmap product and Orvix One out of hero data", () => {
    expect(roadmapProducts.map((product) => product.id).sort()).toEqual([
      "omd", "deploy", "object-storage", "redis", "container-engine", "functions", "queue", "auth", "observability",
    ].sort());
    expect(heroProducts.length).toBeGreaterThan(0);
    expect(heroProducts.every((product) => product.status === "live")).toBe(true);
    expect(heroBadges).toEqual(heroProducts.map((product) => product.short));
    const heroText = JSON.stringify([heroBadges, heroMetrics, heroContent]).toLowerCase();
    for (const product of roadmapProducts) {
      expect(heroProducts.some((item) => item.id === product.id)).toBe(false);
      expect(heroText).not.toContain(product.name.toLowerCase());
      expect(heroText).not.toContain(product.short.toLowerCase());
    }
    expect(orvixOne.status).toBe("live");
    expect(orvixOne.url).toBe("https://one.orvix.id");
    expect(heroText).not.toContain(orvixOne.name);
    expect(platformProducts.every((product) => ["live", "segera"].includes(product.status))).toBe(true);
  });

  it("uses the verified model count in hero copy", () => {
    expect(modelCount).toBe(33);
    expect(heroContent.description).toContain(`${modelCount} model`);
  });
});

describe("AI Plan and Token Plan landing pages", () => {
  it.each([
    ["/token-plan", tokenPlanFaqs, "paket token ai"],
    ["/ai-plan", aiPlanFaqs, "langganan ai murah"],
  ] as const)("provides a canonical %s route with metadata and complete answers", (path, questions, keyword) => {
    expect(getPrerenderPaths().filter((route) => route === path)).toHaveLength(1);
    expect(liveProducts.find((product) => product.id === path.slice(1))?.path).toBe(path);
    const meta = getMetadata(path);
    expect(meta.keyword).toContain(keyword);
    expect(meta.title.length).toBeLessThanOrEqual(60);
    expect(meta.description.length).toBeLessThanOrEqual(155);
    expect(questions.length).toBeGreaterThan(0);
    for (const item of questions) {
      expect(item.question.trim()).not.toBe("");
      expect(item.answer.trim()).not.toBe("");
    }
  });

  it("uses the current prices and daily allowance without advertising a model count", () => {
    expect(tokenIntro.title).toContain(formatIdr(startingPriceIdr));
    expect(planComparison.map((row) => row.price)).toEqual([
      pricingCopy.aiPlanPrice, `Mulai ${formatIdr(startingPriceIdr)}`, pricingCopy.codingPlanPrice,
    ]);
    expect(aiIntro.daily).toContain(formatTokens(aiPlan.fairUse.dailyTokens));
    const copy = JSON.stringify([aiIntro, aiSteps, aiUseCases, aiPlanFaqs, fairUseLimits, planComparison]);
    expect(copy).not.toMatch(/unlimited|\b\d+\+?\s+model\b/i);
  });
});

describe("rupiah pricing contract", () => {
  it("preserves the landing slug and matches gateway CAPI content ID and Jakarta daily reset", () => {
    expect(aiPlan.slug).toBe("ai-plan");
    expect(aiPlan.metaContentId).toBe("orvix-ai-2026-10");
    expect(aiPlan.resetTime).toBe("00.00 WIB");
  });
  it("scopes the teaser to the cheapest Token Plan, rather than image credits", () => {
    expect(startingPriceScope).toBe("Token Plan");
    expect(startingPriceIdr).toBe(Math.min(...tokenPlans.map((plan) => plan.priceIdr)));
    expect(startingPriceIdr).toBe(15_000);
    expect(lowestPaidProductPriceIdr).toBe(Math.min(...allPlans.map((plan) => plan.priceIdr)));
    expect(lowestPaidProductPriceIdr).toBe(imageCredits.priceIdr);
    expect(lowestPaidProductPriceIdr).toBeLessThan(startingPriceIdr);
  });

  it("stores all paid prices as positive integer rupiah with a platform destination and verification date", () => {
    expect(allPlans).toHaveLength(9);
    for (const plan of allPlans) {
      expect(Number.isInteger(plan.priceIdr)).toBe(true);
      expect(plan.priceIdr).toBeGreaterThan(0);
      expect(new URL(plan.platformUrl).origin).toBe("https://platform.orvix.id");
      expect(plan.lastVerified).toBe(lastVerified);
    }
  });

  it("preserves every verified price, token allowance, and expiry choice", () => {
    expect(tokenPlans.map(({ name, priceIdr, variants }) => [name, priceIdr, variants.map(({ tokens, validityDays }) => [tokens, validityDays])])).toEqual([
      ["Ember", 15_000, [[5_000_000, 7]]],
      ["Flame", 40_000, [[17_000_000, 14], [12_000_000, null]]],
      ["Blaze", 80_000, [[35_000_000, 30], [22_000_000, null]]],
      ["Inferno", 150_000, [[65_000_000, 30], [40_000_000, null]]],
    ]);
    for (const plan of tokenPlans) {
      expect(plan.tokens).toBe(plan.variants[0].tokens);
      expect(plan.validityDays).toBe(plan.variants[0].validityDays);
      for (const variant of plan.variants) expect(variant.id === "no-expiry").toBe(variant.validityDays === null);
    }
    expect([aiPlan.priceIdr, aiPlan.validityDays]).toEqual([100_000, 30]);
    expect(aiPlan.fairUse).toEqual({ requestsPerMinute: 20, concurrentRequests: 5, dailyTokens: 20_000_000, cachedTokenPercent: 10 });
    expect([codingPlan.priceIdr, codingPlan.tokens, codingPlan.validityDays]).toEqual([150_000, 60_000_000, 30]);
    expect([imageCredits.priceIdr, imageCredits.credits, imageCredits.validityDays]).toEqual([10_000, 100, 365]);
    expect(uncensoredPlans.map(({ priceIdr, tokens, validityDays }) => [priceIdr, tokens, validityDays])).toEqual([[25_000, 10_000_000, 7], [100_000, 45_000_000, 30]]);
  });
});
describe("gateway integration examples", () => {
  it("exports a copyable curl command without diff markers", () => {
    const lines = gatewayExamples.curl.split("\n");
    expect(lines[0]).toContain("curl https://api.orvix.id/v1/chat/completions");
    expect(lines[1]).toMatch(/^ {2}-H "Authorization: Bearer /);
    expect(lines[2]).toContain('  -H "Content-Type: application/json"');
    expect(lines[2].endsWith("\\")).toBe(true);
    expect(lines[3]).toMatch(/^ {2}-d '\{"model":"orvix\/auto"/);
    expect(gatewayExamples.curl).not.toMatch(/\n\+/);
    expect(gatewayExamples.curl).not.toContain("diff --git");
  });
});

describe("API Store", () => {
  it("exposes one route, source, scope and distinct metadata per product", () => {
    const paths = getAllPages().map(({ path }) => path).filter((path) => path.startsWith("/api-store/") && path !== apiStorePrivacyPath);
    expect(apiCatalog).toHaveLength(11);
    expect(apiCatalog.map((api) => api.path)).not.toContain(apiStorePrivacyPath);
    expect(new Set(apiCatalog.map((api) => api.id)).size).toBe(apiCatalog.length);
    expect(paths.sort()).toEqual(apiCatalog.map((api) => api.path).sort());
    expect(new Set(paths.map((path) => getMetadata(path).title)).size).toBe(paths.length);
    for (const api of apiCatalog) {
      expect(api.path).toBe(`/api-store/${api.id}`);
      expect(api.docsUrl).toBe(`https://docs.orvix.id${api.path}`);
      expect(api.platformUrl).toBe("https://platform.orvix.id/api-store");
      expect(api.scope).toMatch(api.group === "document" ? /:extract$/ : /:read$/);
      expect(api.source).toBeTruthy();
      expect(requestExamples(api).curl).toContain(`https://api.orvix.id/v1${api.endpoint}`);
      expect(getMetadata(api.path)).toMatchObject({
        title: `${api.title} | Orvix`, description: api.description, keyword: api.keyword, image: `/og/banner_api-${api.id}.webp`,
      });
      expect(api.related.length).toBeGreaterThan(0);
      for (const id of api.related) expect(apiCatalog.some((item) => item.id === id && item !== api)).toBe(true);
    }
  });

  it("keeps extraction prices, examples and data quotas aligned with pricing", () => {
    expect(apiStorePricing.pricePerSuccessIdr).toBe(300);
    expect(apiStorePricing.sharedDirectoryCalls).toBe(1_000);
    expect(apiStore.priceLabel).toContain(formatIdr(apiStorePricing.pricePerSuccessIdr));
    expect(documentApis).toHaveLength(3);
    for (const api of documentApis) {
      expect(api.priceIdr).toBe(apiStorePricing.pricePerSuccessIdr);
      expect(api.requestsPerMinute).toBe(apiStorePricing.requestsPerMinute.document);
      const { curl, javascript, python } = requestExamples(api);
      expect(curl).toContain(`-F "file=@${extractions[api.id].file}"`);
      expect(javascript).toContain('form.append("file"');
      expect(python).toContain('files={"file":');
      expect(extractions[api.id].questions.length).toBeGreaterThanOrEqual(3);
    }
    expect(dataApis.filter((api) => api.sharedQuota).map((api) => api.id)).toEqual(["hospitals-indonesia", "universities-indonesia"]);
    expect(dataApis.every((api) => api.priceIdr === 0 && api.requestsPerMinute === apiStorePricing.requestsPerMinute.data)).toBe(true);
    const store = liveProducts.find((product) => product.id === "api-store");
    expect(JSON.stringify([store, apiStore, getMetadata("/api-store")])).not.toMatch(/gratis saat ini/i);
  });
});
