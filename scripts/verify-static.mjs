import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";
import { cspAllows } from "./csp.mjs";
import { apiStorePaths, documentPaths, getPrerenderPaths, getAllPages, getServiceSlugs, ROOT, SITE, wilayahProvincePaths, wilayahRegencyPaths } from "./routes.mjs";
import { canonicalPath, getMetadata, getPost, metadata, posts } from "./seo-metadata.mjs";

// A closed JSDOM window is only freed after the event loop turns; a synchronous loop over every page runs out of heap.
export const releaseClosedWindows = () => new Promise((resolve) => setImmediate(resolve));
export const htmlFile = (path, dist = join(ROOT, "dist")) => join(dist, path === "/" ? "index.html" : `${path}/index.html`);
export function sourceFingerprint() {
  const hash = createHash("sha256");
  function add(path) {
    for (const entry of readdirSync(join(ROOT, path), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const file = `${path}/${entry.name}`;
      if (entry.isDirectory()) add(file);
      else hash.update(file).update(readFileSync(join(ROOT, file)));
    }
  }
  for (const path of ["src", "scripts", "public"]) add(path);
  for (const path of ["astro.config.mjs", "package.json", "vitest.config.ts", "tsconfig.json", "bun.lock"]) hash.update(path).update(readFileSync(join(ROOT, path)));
  return hash.digest("hex");
}

// Astro file routes as patterns: src/pages/api-store/[slug].astro → /api-store/:slug, 404.astro → *.
export function pageRoutes(dir = join(ROOT, "src/pages")) {
  const files = readdirSync(dir, { recursive: true }).filter((file) => file.endsWith(".astro")).map((file) => file.split(sep).join("/"));
  return files.map((file) => {
    if (file === "404.astro") return "*";
    const path = `/${file.replace(/\.astro$/, "").replace(/(^|\/)index$/, "")}`.replace(/\[([^\]]+)\]/g, ":$1").replace(/\/$/, "");
    return path || "/";
  });
}

export function verifyRouteContract() {
  const routes = pageRoutes();
  const concrete = routes.flatMap((path) => {
    if (path === "*") return ["/404"];
    if (path === "/services/:slug") return getServiceSlugs().map((slug) => `/services/${slug}`);
    if (path === "/blog/:slug") return posts.map((post) => `/blog/${post.slug}`);
    if (path === "/api-store/:slug") return apiStorePaths;
    if (path === "/wilayah/:province") return wilayahProvincePaths;
    if (path === "/wilayah/:province/:regency") return wilayahRegencyPaths;
    return [path];
  });
  assert.deepEqual(getPrerenderPaths().sort(), concrete.sort(), "Astro page routes and route inventory must agree");
  const titles = new Map();
  const descriptions = new Map();
  for (const [path, meta] of Object.entries(metadata)) {
    assert(meta.title.length > 0 && meta.title.length <= 60, `${path}: title exceeds 60 characters`);
    assert(meta.description.length > 0 && meta.description.length <= 155, `${path}: description exceeds 155 characters`);
    assert(!titles.has(meta.title), `${path}: duplicate title with ${titles.get(meta.title)}`);
    assert(!descriptions.has(meta.description), `${path}: duplicate description with ${descriptions.get(meta.description)}`);
    titles.set(meta.title, path);
    descriptions.set(meta.description, path);
    assert(existsSync(join(ROOT, "public", meta.image)), `${path}: OG artwork missing`);
  }
}

export function verifyHtml(html, path) {
  // Parse serialized files, never a post-hydration browser DOM. Count tags before
  // reading values, so duplicate shell fallbacks cannot silently pass.
  const dom = new JSDOM(html);
  try {
    const doc = dom.window.document;
    const meta = getMetadata(path);
    const canonical = `${SITE}${canonicalPath(path)}`;
    const one = (selector, attribute, expected) => {
      const nodes = doc.querySelectorAll(selector);
      assert.equal(nodes.length, 1, `${path}: expected one ${selector}`);
      assert.equal(attribute ? nodes[0].getAttribute(attribute) : nodes[0].textContent, expected, `${path}: ${selector}`);
    };
    one("title", null, meta.title);
    one('meta[name="description"]', "content", meta.description);
    one('link[rel="canonical"]', "href", canonical);
    for (const [key, value] of Object.entries({ title: meta.title, description: meta.description, url: canonical, image: `${SITE}${meta.image}`, "image:secure_url": `${SITE}${meta.image}`, "image:width": "1200", "image:height": "630", "image:alt": meta.title, "image:type": meta.image.endsWith(".webp") ? "image/webp" : "image/jpeg", type: getPost(canonicalPath(path)) ? "article" : "website", locale: "id_ID", site_name: "Orvix.id" })) one(`meta[property="og:${key}"]`, "content", value);
    for (const [key, value] of Object.entries({ title: meta.title, description: meta.description, image: `${SITE}${meta.image}`, "image:alt": meta.title, card: "summary_large_image" })) one(`meta[name="twitter:${key}"]`, "content", value);
    one('meta[name="robots"]', "content", path === "/404" ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1");
    assert(doc.querySelector("#root h1"), `${path}: empty app shell`);
    for (const { src } of doc.querySelectorAll('img[src^="http"]')) assert(cspAllows("img-src", src), `${path}: CSP in public/_headers blocks ${src}`);
    const scripts = doc.querySelectorAll('script[type="application/ld+json"]');
    assert.equal(scripts.length, 1, `${path}: one owned JSON-LD graph`);
    const json = JSON.parse(scripts[0].textContent);
    assert.equal(json["@context"], "https://schema.org");
    assert(Array.isArray(json["@graph"]));
    const graph = json["@graph"];
    const ids = graph.map((node) => node["@id"]).filter(Boolean);
    assert.equal(new Set(ids).size, ids.length, `${path}: duplicate schema IDs`);
    const page = graph.filter((node) => node["@type"] === "WebPage");
    assert.equal(page.length, 1);
    assert.equal(page[0].url, canonical);
    assert.equal(page[0].name, meta.title);
    assert.equal(page[0].description, meta.description);
    if (path !== "/404") {
      assert.equal(graph.filter((node) => node["@type"] === "Organization").length, 1);
      assert.equal(graph.filter((node) => node["@type"] === "WebSite").length, 1);
      const address = graph.find((node) => node["@type"] === "Organization").address;
      assert.deepEqual(address, { "@type": "PostalAddress", addressLocality: "Jakarta", addressCountry: "ID" }, "City-level address only, no street address");
    }
    const articles = graph.filter((node) => node["@type"] === "BlogPosting");
    assert.equal(articles.length, getPost(canonicalPath(path)) ? 1 : 0, `${path}: BlogPosting only on articles`);
    for (const article of articles) assert(article.headline && article.datePublished && article.author && article.publisher, `${path}: incomplete BlogPosting`);
    const faq = graph.filter((node) => node["@type"] === "FAQPage");
    assert.equal(faq.length, ["/", "/harga", "/ai-gateway", "/ai-plan", "/token-plan"].includes(path) ? 1 : 0, `${path}: FAQ only where rendered`);
    const bodyText = doc.querySelector("#root").textContent.replace(/\s+/g, " ");
    for (const question of faq[0]?.mainEntity ?? []) {
      assert.equal(question["@type"], "Question");
      assert.equal(question.acceptedAnswer["@type"], "Answer");
      assert(bodyText.includes(question.name), `${path}: FAQ question missing from content`);
      assert(bodyText.includes(question.acceptedAnswer.text), `${path}: FAQ answer missing from content`);
    }
    const products = graph.filter((node) => node["@type"] === "Product");
    assert.equal(products.length > 0, ["/harga", "/ai-plan", "/token-plan"].includes(path) || documentPaths.includes(path));
    if (documentPaths.includes(path)) assert.equal(products.length, 1);
    for (const product of products) {
      assert(product.name && product.description && product.image);
      assert(Array.isArray(product.offers) && product.offers.length);
      for (const offer of product.offers) {
        assert.equal(offer["@type"], "Offer");
        assert.equal(offer.priceCurrency, "IDR");
        assert(Number.isInteger(offer.price) && offer.price > 0);
        assert(offer.url.startsWith("https://platform.orvix.id/"));
        assert(offer.name && offer.description);
      }
    }
    return graph;
  } finally { dom.window.close(); }
}

export async function verifyStatic({ dist = join(ROOT, "dist"), freshness = true } = {}) {
  verifyRouteContract();
  if (freshness) {
    const manifestPath = join(dist, "prerender-manifest.json");
    assert(existsSync(manifestPath), "Run bun run build before tests: prerender manifest missing");
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    assert.equal(manifest.fingerprint, sourceFingerprint(), "Build output is stale: run bun run build before tests");
    assert.deepEqual(manifest.routes, getPrerenderPaths());
  }
  for (const path of getPrerenderPaths()) {
    const file = htmlFile(path, dist);
    assert(existsSync(file), `Missing ${file}; run bun run build`);
    verifyHtml(readFileSync(file, "utf8"), path);
    await releaseClosedWindows();
  }
  const sitemap = new JSDOM(readFileSync(join(dist, "sitemap.xml"), "utf8"), { contentType: "text/xml" });
  const urls = [...sitemap.window.document.querySelectorAll("loc")].map((node) => node.textContent);
  assert.deepEqual(urls, getAllPages().map(({ path }) => `${SITE}${path}`), "Sitemap must contain canonical routes only");
  sitemap.window.close();
  assert.equal(readFileSync(join(dist, "404.html"), "utf8"), readFileSync(htmlFile("/404", dist), "utf8"));
  return getPrerenderPaths().length;
}
// Runs after astro build (npm run build): verify the serialized output, then record which sources it came from.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const count = await verifyStatic({ freshness: false });
  writeFileSync(join(ROOT, "dist", "prerender-manifest.json"), JSON.stringify({ fingerprint: sourceFingerprint(), routes: getPrerenderPaths() }, null, 2));
  console.log(`Verified ${count} serialized HTML files, schema graphs and canonical sitemap.`);
}
