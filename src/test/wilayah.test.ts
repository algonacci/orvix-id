import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { JSDOM } from "jsdom";
import {
  getAllPages,
  getPrerenderPaths,
  ROOT,
  SITE,
  wilayahPaths,
  wilayahProvincePaths,
  wilayahRegencyPaths,
} from "../../scripts/routes.mjs";
import { metadata, wilayahMetadata, wilayahSnapshot } from "../../scripts/seo-metadata.mjs";
import { htmlFile, releaseClosedWindows } from "../../scripts/verify-static.mjs";
import { buildRedirects, buildSlugMap, buildSnapshot } from "../../scripts/wilayah-model.mjs";
import { redirectsFile } from "../../scripts/wilayah-redirects.mjs";
import { loadWilayahSnapshot, validateWilayahSnapshot, wilayahPathList } from "../../scripts/wilayah-data.mjs";
import { WILAYAH_API_PATH, WILAYAH_BASE_PATH, provincePath, regencyPath, attributionText } from "@/data/wilayah/seo.mjs";

const snapshot = wilayahSnapshot;
const allWilayah = new Set(wilayahPathList(snapshot));
const isWilayah = (path: string) => allWilayah.has(path);

type ParsedRow = { attrCode: string; rowCode: string; name: string; postalCodes: string[] };
type ParsedPage = {
  h1: string;
  pageCode: string | null;
  rows: ParsedRow[];
  visibleBreadcrumb: string[];
  breadcrumbLinks: string[];
  jsonBreadcrumb: { name: string; item: string }[];
  attribution: string;
  hasApiLink: boolean;
  text: string;
};

let pageCache: Map<string, ParsedPage> | null = null;

function parsePage(path: string): ParsedPage {
  const html = readFileSync(htmlFile(path), "utf8");
  const dom = new JSDOM(html);
  const doc = dom.window.document as Document;
  const h1 = doc.querySelector("main h1")?.textContent?.trim() ?? "";
  const pageCode = doc.querySelector("[data-page-code]")?.textContent?.trim() ?? null;
  const rows = Array.from(doc.querySelectorAll("[data-kode]")).map((node) => {
    const li = node as HTMLElement;
    const rowCode = li.querySelector("[data-row-code]")?.textContent?.trim() ?? "";
    const nameEl = li.querySelector("[data-row-name]") ?? li.querySelector("a");
    const name = nameEl?.textContent?.trim() ?? "";
    const postalText = li.querySelector("[data-postal-codes]")?.textContent?.replace(/\s+/g, " ").trim();
    return {
      attrCode: li.getAttribute("data-kode") ?? "",
      rowCode,
      name,
      postalCodes: postalText ? (postalText.match(/\d{5}/g) ?? []) : [],
    };
  });
  const nav = doc.querySelector('nav[aria-label="Breadcrumb"]');
  const visibleBreadcrumb = nav
    ? Array.from(nav.querySelectorAll("li")).map((li) => {
        const element = li as HTMLElement;
        return (element.querySelector("a")?.textContent ?? element.querySelector("[aria-current]")?.textContent ?? "").trim();
      })
    : [];
  const breadcrumbLinks = nav
    ? Array.from(nav.querySelectorAll("a")).map((link) => (link as HTMLAnchorElement).getAttribute("href") ?? "")
    : [];
  const jsonLd = JSON.parse(doc.querySelector('script[type="application/ld+json"]')?.textContent ?? "{}") as { "@graph"?: { "@type"?: string; itemListElement?: { name?: string; item?: string }[] }[] };
  const breadcrumbNode = (jsonLd["@graph"] ?? []).find((node) => node["@type"] === "BreadcrumbList");
  const jsonBreadcrumb = (breadcrumbNode?.itemListElement ?? []).map((item) => ({ name: item.name ?? "", item: item.item ?? "" }));
  const attribution = doc.querySelector("[data-wilayah-attribution]")?.textContent?.replace(/\s+/g, " ").trim() ?? "";
  const hasApiLink = Boolean(doc.querySelector(`a[href="${WILAYAH_API_PATH}"]`));
  const text = doc.querySelector("#root")?.textContent?.replace(/\s+/g, " ") ?? "";
  dom.window.close();
  return { h1, pageCode, rows, visibleBreadcrumb, breadcrumbLinks, jsonBreadcrumb, attribution, hasApiLink, text };
}

async function parsedPages() {
  if (!pageCache) {
    const pages = new Map<string, ParsedPage>();
    for (const path of wilayahPaths) {
      pages.set(path, parsePage(path));
      await releaseClosedWindows();
    }
    pageCache = pages;
  }
  return pageCache;
}

function pageExpectation(path: string) {
  if (path === "/wilayah") {
    return {
      h1: "Wilayah Indonesia",
      code: null as string | null,
      children: snapshot.index.provinces.map((province) => ({ code: province.code, name: province.name, postalCodes: null as string[] | null })),
      breadcrumb: [
        { name: "Beranda", path: "/" },
        { name: "Wilayah", path: WILAYAH_BASE_PATH },
      ],
      parent: "/",
    };
  }
  const parts = path.split("/").filter(Boolean);
  const province = snapshot.provinces.find((item) => item.slug === parts[1]);
  if (!province) throw new Error(`Unknown province slug for ${path}`);
  if (parts.length === 2) {
    return {
      h1: `Provinsi ${province.name}`,
      code: province.code,
      children: province.regencies.map((regency) => ({ code: regency.code, name: regency.name, postalCodes: null as string[] | null })),
      breadcrumb: [
        { name: "Beranda", path: "/" },
        { name: "Wilayah", path: WILAYAH_BASE_PATH },
        { name: province.name, path: provincePath(province) },
      ],
      parent: WILAYAH_BASE_PATH,
    };
  }
  const regency = province.regencies.find((item) => item.slug === parts[2]);
  if (!regency) throw new Error(`Unknown regency slug for ${path}`);
  return {
    h1: regency.name,
    code: regency.code,
    children: regency.districts.map((district) => ({ code: district.code, name: district.name, postalCodes: district.postalCodes })),
    breadcrumb: [
      { name: "Beranda", path: "/" },
      { name: "Wilayah", path: WILAYAH_BASE_PATH },
      { name: province.name, path: provincePath(province) },
      { name: regency.name, path: regencyPath(province, regency) },
    ],
    parent: provincePath(province),
  };
}

describe("wilayah data invariants", () => {
  it("WIL-PAGE-001: route inventory matches snapshot records plus index", () => {
    const records = snapshot.provinces.length + snapshot.provinces.reduce((sum: number, province) => sum + province.regencies.length, 0);
    expect(wilayahPaths.length).toBe(records + 1);
    expect(wilayahPaths.slice().sort()).toEqual(wilayahPathList(snapshot).sort());
    expect(getPrerenderPaths().filter(isWilayah).length).toBe(records + 1);
    expect(getAllPages().filter((page) => isWilayah(page.path)).length).toBe(records + 1);
    expect(wilayahProvincePaths.length).toBe(snapshot.provinces.length);
    expect(wilayahRegencyPaths.length).toBe(records - snapshot.provinces.length);
    expect(Object.keys(wilayahMetadata).length).toBe(records + 1);
  });

  it("WIL-PAGE-004: committed slug map equals generator output and slugs are unique", () => {
    const committed = JSON.parse(readFileSync(join(ROOT, "src/data/wilayah/slugs.json"), "utf8"));
    const expected = buildSlugMap(snapshot.provinces, snapshot.provinces.flatMap((province) => province.regencies));
    expect(committed).toEqual(expected);
    expect(snapshot.slugs).toEqual(expected);
    const values = Object.values(committed) as string[];
    expect(new Set(values).size).toBe(values.length);
    const paths = wilayahPathList(snapshot);
    expect(new Set(paths).size).toBe(paths.length);
    expect(committed["33"]).toBe("jawa-tengah");
    expect(committed["33.17"]).toBe("kabupaten-rembang");
    expect(committed["32.04"]).toBe("kabupaten-bandung");
    expect(committed["32.73"]).toBe("kota-bandung");
    expect(committed["32.04"]).not.toBe(committed["32.73"]);
  });

  it("WIL-PAGE-004 (K7): removed or renamed slugs map to parent, and _redirects stays synced", () => {
    const redirects = buildRedirects(
      { "32": "jawa-barat", "32.04": "kabupaten-bandung", "32.99": "kabupaten-lama" },
      { "32": "jawa-barat", "32.04": "kabupaten-bandung-baru" },
      [],
    );
    expect(redirects).toEqual([
      { source: "/wilayah/jawa-barat/kabupaten-bandung", destination: "/wilayah/jawa-barat" },
      { source: "/wilayah/jawa-barat/kabupaten-lama", destination: "/wilayah/jawa-barat" },
    ]);
    expect(buildRedirects({ "99": "provinsi-lama" }, {}, [])).toEqual([{ source: "/wilayah/provinsi-lama", destination: "/wilayah" }]);
    const mapping = JSON.parse(readFileSync(join(ROOT, "src/data/wilayah/redirects.json"), "utf8"));
    expect(mapping).toEqual([]);
    expect(readFileSync(join(ROOT, "public/_redirects"), "utf8").replace(/\r\n/g, "\n")).toBe(redirectsFile(mapping));
    expect(redirectsFile(redirects)).toContain("\n/wilayah/jawa-barat/kabupaten-bandung /wilayah/jawa-barat 301\n");
  });

  it("WIL-PAGE-010: broken snapshot throws clear errors", () => {
    const clone = () => JSON.parse(JSON.stringify(snapshot));
    const badMeta = clone();
    badMeta.meta.snapshotDate = "19-12-2026";
    expect(() => validateWilayahSnapshot(badMeta)).toThrow(/snapshotDate/);
    const emptyProvince = clone();
    emptyProvince.provinces[0].regencies = [];
    expect(() => validateWilayahSnapshot(emptyProvince)).toThrow(/kabupaten\/kota kosong/);
    const badCode = clone();
    badCode.provinces[0].code = "1";
    expect(() => validateWilayahSnapshot(badCode)).toThrow(/kode provinsi/);
    const badSlug = clone();
    delete badSlug.slugs[badSlug.provinces[0].code];
    expect(() => validateWilayahSnapshot(badSlug)).toThrow(/slugs\.json/);
    const badPostal = clone();
    badPostal.provinces[0].regencies[0].districts[0].postalCodes = ["123"];
    expect(() => validateWilayahSnapshot(badPostal)).toThrow(/kode pos/);
    const badCapital = clone();
    badCapital.provinces[0].regencies[0].capital = "\tUngaran";
    expect(() => validateWilayahSnapshot(badCapital)).toThrow(/ibukota/);
    expect(() => buildSnapshot({ provinces: [], regencies: [], districts: [], kodeposRows: [], meta: {} })).toThrow(/kosong/);
    expect(() => buildSnapshot({
      provinces: [{ code: "11", name: "Aceh", capital: "Banda Aceh" }],
      regencies: [{ code: "99.01", name: "Kabupaten X", capital: "X" }],
      districts: [], kodeposRows: [], meta: {},
    })).toThrow(/induk/);

    const dir = mkdtempSync(join(tmpdir(), "wilayah-snapshot-"));
    try {
      expect(() => loadWilayahSnapshot(dir)).toThrow(/tidak ditemukan/);
      writeFileSync(join(dir, "meta.json"), "");
      expect(() => loadWilayahSnapshot(dir)).toThrow(/kosong/);
      writeFileSync(join(dir, "meta.json"), "{not-json");
      expect(() => loadWilayahSnapshot(dir)).toThrow(/rusak/);
      cpSync(join(ROOT, "src/data/wilayah"), dir, { recursive: true });
      rmSync(join(dir, "provinces", "bali.json"));
      expect(() => loadWilayahSnapshot(dir)).toThrow(/tidak ditemukan/);
      cpSync(join(ROOT, "src/data/wilayah/provinces/bali.json"), join(dir, "provinces", "bali.json"));
      const index = JSON.parse(readFileSync(join(dir, "index.json"), "utf8"));
      index.provinces[0].name = "Nama Salah";
      writeFileSync(join(dir, "index.json"), JSON.stringify(index));
      expect(() => loadWilayahSnapshot(dir)).toThrow(/tidak cocok/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("WIL-PAGE-002: every page shows the name and code of its own snapshot record", async () => {
    const pages = await parsedPages();
    for (const path of wilayahPaths) {
      const page = pages.get(path)!;
      const expected = pageExpectation(path);
      expect(page.h1, path).toBe(expected.h1);
      expect(page.pageCode, path).toBe(expected.code);
      const rowsByCode = new Map(page.rows.map((row) => [row.attrCode, row]));
      for (const child of expected.children) {
        const row = rowsByCode.get(child.code);
        expect(row, `${path} missing child ${child.code}`).toBeDefined();
        expect(row!.rowCode, `${path} row code`).toBe(child.code);
        expect(row!.name, `${path} row name`).toBe(child.name);
      }
    }
  }, 60000);

  it("WIL-PAGE-003: child lists equal snapshot descendants exactly", async () => {
    const pages = await parsedPages();
    for (const path of wilayahPaths) {
      const page = pages.get(path)!;
      const expected = pageExpectation(path);
      expect(page.rows.map((row) => row.attrCode).sort(), path).toEqual(expected.children.map((child) => child.code).sort());
      expect(new Set(page.rows.map((row) => row.attrCode)).size, path).toBe(page.rows.length);
    }
  }, 60000);

  it("WIL-PAGE-006: breadcrumb, parent link and API link match on every page", async () => {
    const pages = await parsedPages();
    for (const path of wilayahPaths) {
      const page = pages.get(path)!;
      const expected = pageExpectation(path);
      expect(page.visibleBreadcrumb, path).toEqual(expected.breadcrumb.map((item) => item.name));
      expect(page.jsonBreadcrumb, path).toEqual(expected.breadcrumb.map((item) => ({ name: item.name, item: `${SITE}${item.path}` })));
      expect(page.breadcrumbLinks, path).toEqual(expected.breadcrumb.slice(0, -1).map((item) => item.path));
      expect(page.breadcrumbLinks, path).toContain(expected.parent);
      expect(page.hasApiLink, path).toBe(true);
    }
  }, 60000);

  it("WIL-PAGE-007: every page shows source attribution and snapshot date", async () => {
    const pages = await parsedPages();
    const required = attributionText(snapshot.meta);
    for (const path of wilayahPaths) {
      const page = pages.get(path)!;
      expect(page.attribution, path).toContain(required);
      expect(page.attribution, path).toContain("Kepmendagri No. 300.2.2-2430 Tahun 2025");
      expect(page.attribution, path).toContain("cahyadsn/wilayah (MIT)");
      expect(page.attribution, path).toContain("sooluh/kodepos (Apache-2.0)");
      expect(page.attribution, path).toContain(snapshot.meta.snapshotDate);
    }
  }, 60000);

  it("WIL-PAGE-011: static HTML contains all lists and postal codes, and territory chunks do not fetch", async () => {
    const pages = await parsedPages();
    for (const path of wilayahPaths) {
      const page = pages.get(path)!;
      const expected = pageExpectation(path);
      const rowsByCode = new Map(page.rows.map((row) => [row.attrCode, row]));
      for (const child of expected.children) {
        const row = rowsByCode.get(child.code)!;
        if (child.postalCodes) {
          expect(row.postalCodes.slice().sort(), `${path} ${child.code}`).toEqual(child.postalCodes.slice().sort());
        }
      }
      if (path === "/wilayah" || path.split("/").filter(Boolean).length === 2) {
        expect(page.rows.length, path).toBeGreaterThan(0);
      }
    }
    // Astro build: wilayah pages render on the server; check every script they load instead of route chunks.
    const assetsDir = join(ROOT, "dist/_astro");
    const files = readdirSync(assetsDir).filter((name: string) => name.endsWith(".js"));
    const chunkText = new Map(files.map((name) => [name, readFileSync(join(assetsDir, name), "utf8")]));
    const wilayahChunks = new Set<string>();
    for (const path of wilayahPaths) {
      const dom = new JSDOM(readFileSync(htmlFile(path), "utf8"));
      for (const script of Array.from<Element>(dom.window.document.querySelectorAll("script[src]"))) wilayahChunks.add(script.getAttribute("src")!.replace("/_astro/", ""));
      expect(dom.window.document.querySelectorAll("script:not([src]):not([type='application/ld+json'])"), path).toHaveLength(0);
      dom.window.close();
      await releaseClosedWindows();
    }
    expect(wilayahChunks.size).toBeGreaterThan(0);
    for (const name of wilayahChunks) {
      expect(chunkText.get(name)!, name).not.toMatch(/\bfetch\s*\(/);
      expect(chunkText.get(name)!, name).not.toContain("postalCodes");
      expect(chunkText.get(name)!, name).not.toContain("data-wilayah-attribution");
    }
    for (const [name, text] of chunkText) expect(text, name).not.toContain("postalCodes");
  }, 60000);

  it("WIL-PAGE-008: wilayah copy avoids forbidden claims", async () => {
    const forbidden = [
      { name: "resmi", pattern: /\bresmi(?:nya)?\b/i },
      { name: "terverifikasi", pattern: /\bterverifikasi(?:nya)?\b/i },
      { name: "langsung dari Kemendagri", pattern: /berasal\s+langsung\s+dari\s+kemendagri/i },
    ];
    const collect = (dir: string): string[] => {
      const result: string[] = [];
      for (const entry of readdirSync(dir)) {
        const full = join(dir, entry);
        if (statSync(full).isDirectory()) result.push(...collect(full));
        else result.push(full);
      }
      return result;
    };
    const files = [
      ...collect(join(ROOT, "src/pages/wilayah")),
      ...collect(join(ROOT, "src/views/wilayah")),
      ...collect(join(ROOT, "src/data/wilayah")),
      join(ROOT, "scripts/seo-metadata.mjs"),
      join(ROOT, "scripts/wilayah-model.mjs"),
    ];
    for (const file of files) {
      const content = readFileSync(file, "utf8");
      for (const item of forbidden) {
        expect(content, `${file}: ${item.name}`).not.toMatch(item.pattern);
      }
    }
    for (const meta of Object.values(wilayahMetadata) as { title: string; description: string; keyword: string }[]) {
      for (const item of forbidden) {
        expect(`${meta.title} ${meta.description} ${meta.keyword}`, item.name).not.toMatch(item.pattern);
      }
    }
    for (const [path, page] of await parsedPages()) {
      for (const item of forbidden) {
        expect(page.text, `${path}: ${item.name}`).not.toMatch(item.pattern);
      }
    }
  }, 60000);

  it("WIL-PAGE-012: non-wilayah routes, metadata and sitemap are unchanged", () => {
    const fixture = JSON.parse(readFileSync(join(ROOT, "src/test/fixtures/wilayah-baseline.json"), "utf8"));
    const nonWilayah = (path: string) => !isWilayah(path);
    expect(getPrerenderPaths().filter(nonWilayah).sort()).toEqual([...fixture.routes].sort());
    const currentMetadata = Object.fromEntries(Object.entries(metadata).filter(([path]) => nonWilayah(path)));
    expect(currentMetadata).toEqual(fixture.metadata);
    const currentSitemap = getAllPages().filter((page) => nonWilayah(page.path)).map(({ path, changefreq, priority }) => ({ path, changefreq, priority }));
    expect(currentSitemap).toEqual(fixture.sitemap);
    const sitemapDom = new JSDOM(readFileSync(join(ROOT, "dist/sitemap.xml"), "utf8"), { contentType: "text/xml" });
    const entries = Array.from(sitemapDom.window.document.querySelectorAll("url") as NodeListOf<Element>).map((node) => ({
      loc: node.querySelector("loc")?.textContent ?? "",
      changefreq: node.querySelector("changefreq")?.textContent ?? "",
      priority: node.querySelector("priority")?.textContent ?? "",
    })).filter((entry) => !isWilayah(entry.loc.replace(SITE, "")));
    sitemapDom.window.close();
    expect(entries).toEqual(fixture.sitemap.map((entry) => ({ loc: `${SITE}${entry.path}`, changefreq: entry.changefreq, priority: entry.priority })));
  });

  it("has complete wilayah metadata coverage", () => {
    for (const path of wilayahPaths) {
      expect(metadata[path], path).toBeDefined();
    }
  });
});
