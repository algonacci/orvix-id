import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const DEFAULT_DIR = join(process.cwd(), "src/data/wilayah/provinces");

export function buildNikWilayahLookup(dir = DEFAULT_DIR) {
  const lookup = {};
  for (const file of readdirSync(dir).filter((name) => name.endsWith(".json")).sort()) {
    const province = JSON.parse(readFileSync(join(dir, file), "utf8"));
    for (const regency of province.regencies ?? []) {
      for (const district of regency.districts ?? []) {
        const code = String(district.code).replace(/\./g, "");
        if (!/^\d{6}$/.test(code)) throw new Error(`Kode kecamatan tidak 6 digit: ${district.code}`);
        lookup[code] = [province.name, regency.name, district.name];
      }
    }
  }
  if (Object.keys(lookup).length === 0) throw new Error("Lookup wilayah NIK kosong");
  return lookup;
}
