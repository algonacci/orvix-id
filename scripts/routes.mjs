import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import apiCatalog from "../src/data/apiCatalog.json" with { type: "json" };
import { aliases, bankSnapshot, directoryMetadata, getPost, holidaySnapshot, kbliSnapshotDate, metadata, wilayahSnapshot } from "./seo-metadata.mjs";
import { indonesianPaths } from "./seo-base.mjs";
export { SITE } from "./seo-metadata.mjs";
export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const documentPaths = Object.keys(apiCatalog.document).map((id) => `/api-store/${id}`);
export const apiStorePaths = [...documentPaths, ...Object.keys(apiCatalog.data).map((id) => `/api-store/${id}`)];
export const wilayahPaths = Object.keys(metadata).filter((path) => path === "/wilayah" || path.startsWith("/wilayah/"));
export const wilayahProvincePaths = wilayahPaths.filter((path) => path.split("/").filter(Boolean).length === 2);
export const wilayahRegencyPaths = wilayahPaths.filter((path) => path.split("/").filter(Boolean).length === 3);
export const holidayYearPaths = holidaySnapshot.meta.years.map((year) => `/libur-nasional/${year}`);
export const publicDataPaths = ["/libur-nasional", ...holidayYearPaths, "/cek-nik"];
export const directoryPaths = Object.keys(directoryMetadata);
export const bankPaths = directoryPaths.filter((path) => path.startsWith("/kode-bank/"));
export function getServiceSlugs() {
  const source = readFileSync(join(ROOT, "src/data/siteContent.tsx"), "utf8");
  const slugs = [...source.matchAll(/^\s{4}slug:\s*"([a-z0-9-]+)",$/gm)].map((m) => m[1]);
  if (!slugs.length) throw new Error("No enterprise service slugs found");
  return slugs;
}
export function getAllPages() {
  return Object.keys(metadata).filter((path) => path !== "/404").map((page) => {
    // An English page is listed like its Indonesian original.
    const path = indonesianPaths[page] ?? page;
    const isWilayah = path === "/wilayah" || path.startsWith("/wilayah/");
    const isPublicData = publicDataPaths.includes(path);
    const isDirectory = directoryPaths.includes(path);
    return {
      path: page,
      lastmod: isWilayah ? wilayahSnapshot.meta.snapshotDate : isPublicData ? holidaySnapshot.meta.snapshotDate : isDirectory ? (path === "/kbli" ? kbliSnapshotDate : bankSnapshot.snapshotDate) : getPost(path)?.updated,
      changefreq: ["/", "/harga", "/ai-plan", "/token-plan", "/uncensored-plan", "/ai-gateway", "/coding", "/api-store", "/blog"].includes(path) ? "weekly" : "monthly",
      priority: path === "/" ? "1.0" : isWilayah || isPublicData || isDirectory ? "0.8" : path.startsWith("/services/") || path.startsWith("/blog/") || apiStorePaths.includes(path) ? "0.8" : "0.9",
    };
  });
}
export function getPrerenderPaths() {
  return [...getAllPages().map(({ path }) => path), ...Object.keys(aliases), "/404"];
}
