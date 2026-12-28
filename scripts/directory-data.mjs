import { readFileSync } from "node:fs";
import { join } from "node:path";
import { featuredBanks } from "../src/data/banks/seo.mjs";
import { kbliTopics } from "../src/data/kbli/seo.mjs";

const read = (path) => JSON.parse(readFileSync(join(process.cwd(), "src/data", path), "utf8"));
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function validateBanks(snapshot) {
  const fail = (message) => { throw new Error(`Snapshot kode bank: ${message}`); };
  if (!DATE.test(snapshot.snapshotDate) || !DATE.test(snapshot.verifiedAt)) fail("tanggal harus YYYY-MM-DD");
  for (const key of ["codes", "bic"]) if (!snapshot.source?.[key]?.url?.startsWith("https://")) fail(`source.${key}.url wajib https`);
  const seen = new Set();
  for (const { code, bic, name } of snapshot.banks) {
    if (typeof code !== "string" || !/^\d{3}$/.test(code)) fail(`kode ${name} harus teks 3 digit`);
    if (!/^[A-Z]{4}ID[A-Z0-9]{2}$/.test(bic)) fail(`BIC ${name} tidak valid: ${bic}`);
    if (seen.has(code) || seen.has(bic)) fail(`kode ganda pada ${name}`);
    seen.add(code).add(bic);
  }
  for (const { slug, bic, related } of featuredBanks) for (const item of [bic, ...related]) if (!seen.has(item)) fail(`${slug} menunjuk BIC yang tidak ada: ${item}`);
  return snapshot;
}

export const loadBanks = () => validateBanks(read("banks/banks.json"));

export function loadKbli() {
  const meta = read("kbli/meta.json");
  const codes = read("kbli/codes.json");
  const titles = new Map(codes);
  if (codes.length !== 1559 || titles.size !== 1559 || meta.categories.length !== 22) throw new Error("Snapshot KBLI: jumlah kode tidak sama dengan publikasi BPS");
  for (const { id, codes: wanted } of kbliTopics) for (const code of wanted) if (!titles.has(code)) throw new Error(`Snapshot KBLI: ${id} memakai kode yang tidak ada: ${code}`);
  return { meta, codes, titles };
}
