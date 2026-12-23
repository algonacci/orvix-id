import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const mappingPath = join(ROOT, "src/data/wilayah/redirects.json");

export function redirectsFile(mapping) {
  if (!Array.isArray(mapping)) throw new Error("Wilayah redirects: src/data/wilayah/redirects.json harus berupa array");
  const lines = mapping.map((entry) => {
    if (!entry || typeof entry.source !== "string" || typeof entry.destination !== "string") {
      throw new Error("Wilayah redirects: setiap entri harus memiliki source dan destination");
    }
    return `${entry.source} ${entry.destination} 301`;
  });
  return ["# Dibuat oleh `bun run wilayah:redirects`; jangan edit manual.", ...lines, ""].join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const mapping = JSON.parse(readFileSync(mappingPath, "utf8"));
  writeFileSync(join(ROOT, "public/_redirects"), redirectsFile(mapping), "utf8");
  console.log(`public/_redirects — ${mapping.length} redirect wilayah`);
}
