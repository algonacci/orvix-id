import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const mappingPath = join(ROOT, "src/data/wilayah/redirects.json");
const vercelPath = join(ROOT, "vercel.json");

const mapping = JSON.parse(readFileSync(mappingPath, "utf8"));
if (!Array.isArray(mapping)) throw new Error("Wilayah redirects: src/data/wilayah/redirects.json harus berupa array");
const redirects = mapping.map((entry) => {
  if (!entry || typeof entry.source !== "string" || typeof entry.destination !== "string") {
    throw new Error("Wilayah redirects: setiap entri harus memiliki source dan destination");
  }
  return { source: entry.source, destination: entry.destination, statusCode: 301 };
});
const config = JSON.parse(readFileSync(vercelPath, "utf8"));
config.redirects = redirects;
writeFileSync(vercelPath, JSON.stringify(config, null, 2) + "\n", "utf8");
console.log(`vercel.json — ${redirects.length} redirect wilayah`);
