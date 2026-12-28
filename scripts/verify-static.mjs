import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";
import { cspAllows } from "./csp.mjs";
import { apiStorePaths, bankPaths, documentPaths, getPrerenderPaths, getAllPages, getServiceSlugs, holidayYearPaths, ROOT, SITE, wilayahProvincePaths, wilayahRegencyPaths } from "./routes.mjs";
import { loadHolidaySnapshot } from "./holidays-data.mjs";
import { canonicalPath, getMetadata, getPost, metadata, posts } from "./seo-metadata.mjs";
import { englishPaths, indonesianPaths, isEnglishPath } from "./seo-base.mjs";

// Common Indonesian words; on an English page they only appear inside lang="id" or hreflang="id" elements.
const INDONESIAN = /(?<![\p{L}\d@./-])(yang|dan|untuk|dengan|dari|kami|kita|tidak|adalah|pada|bisa|dalam|anda|lebih|sudah|juga|akan|oleh|jasa|layanan|beranda|hubungi|tentang|selengkapnya|harga|kantor|aplikasi|perusahaan|jaringan|pembuatan|setiap|sesuai|lihat|pilih|mulai|belum|sebelum|setelah|tanpa|hanya|karena|halaman|gambar|unduh|daftar|kebijakan|kontak|semua|baca|artikel|paket|saldo|kuota|berlaku|gratis|bayar|segera|panduan|pertanyaan)(?![\p{L}\d@/-])/iu;
const sourcePath = (path) => indonesianPaths[path] ?? path;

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
    if (path === "/en/services/:slug") return getServiceSlugs().map((slug) => englishPaths[`/services/${slug}`]);
    if (path === "/en/api-store/:slug") return apiStorePaths.map((id) => englishPaths[id]);
    if (path === "/wilayah/:province") return wilayahProvincePaths;
    if (path === "/wilayah/:province/:regency") return wilayahRegencyPaths;
    if (path === "/libur-nasional/:year") return holidayYearPaths;
    if (path === "/kode-bank/:slug") return bankPaths;
    return [path];
  });
  assert.deepEqual(getPrerenderPaths().sort(), concrete.sort(), "Astro page routes and route inventory must agree");
  for (const [id, en] of Object.entries(englishPaths)) {
    assert(metadata[id] && metadata[en], `${id} -> ${en}: both languages need metadata`);
    assert(isEnglishPath(en) && !isEnglishPath(id), `${id} -> ${en}: English addresses live under /en`);
  }
  assert.deepEqual(Object.keys(metadata).filter(isEnglishPath).sort(), Object.values(englishPaths).sort(), "Every English page has an Indonesian original");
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
  assert(!html.includes("\0"), `${path}: NUL byte in the HTML, see experimentalDisableStreaming in astro.config.mjs`);
  // Parse serialized files, never a post-hydration browser DOM. Count tags before
  // reading values, so duplicate shell fallbacks cannot silently pass.
  const dom = new JSDOM(html);
  try {
    const doc = dom.window.document;
    const meta = getMetadata(path);
    const canonical = `${SITE}${canonicalPath(path)}`;
    const english = isEnglishPath(path);
    const source = sourcePath(canonicalPath(path));
    const one = (selector, attribute, expected) => {
      const nodes = doc.querySelectorAll(selector);
      assert.equal(nodes.length, 1, `${path}: expected one ${selector}`);
      assert.equal(attribute ? nodes[0].getAttribute(attribute) : nodes[0].textContent, expected, `${path}: ${selector}`);
    };
    one("title", null, meta.title);
    one('meta[name="description"]', "content", meta.description);
    one('link[rel="canonical"]', "href", canonical);
    for (const [key, value] of Object.entries({ title: meta.title, description: meta.description, url: canonical, image: `${SITE}${meta.image}`, "image:secure_url": `${SITE}${meta.image}`, "image:width": "1200", "image:height": "630", "image:alt": meta.title, "image:type": meta.image.endsWith(".webp") ? "image/webp" : "image/jpeg", type: getPost(canonicalPath(path)) ? "article" : "website", locale: english ? "en_US" : "id_ID", site_name: "Orvix.id" })) one(`meta[property="og:${key}"]`, "content", value);
    for (const [key, value] of Object.entries({ title: meta.title, description: meta.description, image: `${SITE}${meta.image}`, "image:alt": meta.title, card: "summary_large_image" })) one(`meta[name="twitter:${key}"]`, "content", value);
    one('meta[name="robots"]', "content", path === "/404" ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1");
    assert(doc.querySelector("#root h1"), `${path}: empty app shell`);
    for (const { src } of doc.querySelectorAll('img[src^="http"]')) assert(cspAllows("img-src", src), `${path}: CSP in public/_headers blocks ${src}`);
    assert.equal(doc.documentElement.lang, english ? "en" : "id", `${path}: html lang`);
    verifyAlternates(doc, path);
    if (english) verifyEnglish(doc, path);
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
    assert.equal(faq.length, ["/", "/harga", "/ai-gateway", "/ai-plan", "/token-plan", "/uncensored-plan"].includes(source) || path === "/en/openrouter-alternative" ? 1 : 0, `${path}: FAQ only where rendered`);
    const bodyText = doc.querySelector("#root").textContent.replace(/\s+/g, " ");
    for (const question of faq[0]?.mainEntity ?? []) {
      assert.equal(question["@type"], "Question");
      assert.equal(question.acceptedAnswer["@type"], "Answer");
      assert(bodyText.includes(question.name), `${path}: FAQ question missing from content`);
      assert(bodyText.includes(question.acceptedAnswer.text), `${path}: FAQ answer missing from content`);
    }
    const products = graph.filter((node) => node["@type"] === "Product");
    assert.equal(products.length > 0, ["/harga", "/ai-plan", "/token-plan", "/uncensored-plan"].includes(source) || documentPaths.includes(source));
    if (documentPaths.includes(source)) assert.equal(products.length, 1);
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

// Pages with an English version list both languages and x-default (English); single-language pages list none.
function verifyAlternates(doc, path) {
  const canonical = canonicalPath(path);
  const other = path === "/404" ? undefined : isEnglishPath(canonical) ? indonesianPaths[canonical] : englishPaths[canonical];
  const links = [...doc.querySelectorAll('link[rel="alternate"][hreflang]')].map((link) => [link.getAttribute("hreflang"), link.getAttribute("href")]);
  if (!other) return assert.deepEqual(links, [], `${path}: hreflang on a single-language page`);
  const [id, en] = isEnglishPath(canonical) ? [other, canonical] : [canonical, other];
  const url = (to) => `${SITE}${to === "/" ? "/" : to}`;
  assert.deepEqual(links, [["id", url(id)], ["en", url(en)], ["x-default", url(en)]], `${path}: hreflang`);
}

// English pages: no untranslated text, no raw [[name]] markers, and links to Indonesian-only pages say so.
function verifyEnglish(doc, path) {
  const page = doc.documentElement.cloneNode(true);
  for (let t; (t = page.querySelector("template")); ) t.replaceWith(t.content.cloneNode(true));
  for (const link of page.querySelectorAll("a[href]")) {
    const href = link.getAttribute("href");
    assert(!href.startsWith("https://docs.orvix.id/id"), `${path}: documentation link to the Indonesian docs: ${href}`);
    if (!href.startsWith("/") || href.startsWith("//") || isEnglishPath(href.split("#")[0])) continue;
    const label = `${link.textContent} ${link.getAttribute("aria-label") ?? ""}`;
    assert.equal(link.getAttribute("hreflang"), "id", `${path}: link to Indonesian page ${href} needs hreflang="id"`);
    assert(/Indonesia/.test(label) || link.closest('[lang="id"]'), `${path}: link to Indonesian page ${href} must say it is in Indonesian ("${label.trim()}")`);
  }
  const strings = (value) => typeof value === "string" ? (/^https?:/.test(value) ? [] : [value]) : value && typeof value === "object" ? Object.values(value).flatMap(strings) : [];
  const texts = [...page.querySelectorAll('script[type="application/ld+json"]')].flatMap((node) => strings(JSON.parse(node.textContent)));
  page.querySelectorAll('[lang="id"], [hreflang="id"], script, style, pre, code').forEach((node) => node.remove());
  const walk = doc.createTreeWalker(page, 4);
  for (let node; (node = walk.nextNode()); ) texts.push(node.data);
  for (const node of page.querySelectorAll("[alt], [aria-label], [placeholder], [title]")) for (const key of ["alt", "aria-label", "placeholder", "title"]) texts.push(node.getAttribute(key) ?? "");
  for (const node of page.querySelectorAll('meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]')) if (!/^https?:/.test(node.content)) texts.push(node.content);
  for (const node of page.querySelectorAll('a[href*="wa.me"]')) texts.push(new URL(node.getAttribute("href")).searchParams.get("text") ?? "");
  const lines = texts.join("\n").split("\n");
  assert(!lines.some((line) => line.includes("[[")), `${path}: raw [[name]] marker in English page`);
  const left = lines.find((line) => INDONESIAN.test(line));
  const at = left ? INDONESIAN.exec(left).index : 0;
  assert(!left, `${path}: Indonesian text left on English page: …${left?.slice(Math.max(0, at - 60), at + 60)}…`);
}

export async function verifyStatic({ dist = join(ROOT, "dist"), freshness = true } = {}) {
  loadHolidaySnapshot();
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
