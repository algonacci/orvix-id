// Usage: node scripts/kbli-snapshot.mjs <gateway>/db/migrations/175_kbli_2025_seed.sql
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const sql = readFileSync(process.argv[2], "utf8");
const KEEP = new Set("3D AKAP AKDP B2 B3 CD DVD IOT IPTV ITKP JPT LKS LPG OPT PRT SMS YTDL ISLAM PROTESTAN KATOLIK HINDU BUDDHA KONGHUCU INDONESIA".split(" "));
const proper = (word) => (/^(ISLAM|PROTESTAN|KATOLIK|HINDU|BUDDHA|KONGHUCU|INDONESIA)$/.test(word) ? word[0] + word.slice(1).toLowerCase() : word);
const sentence = (title) => {
  const text = title.replace(/[A-Z0-9]+/g, (word) => (KEEP.has(word) ? proper(word) : word.toLowerCase()));
  return text[0].toUpperCase() + text.slice(1);
};
const rows = [...sql.matchAll(/\('([A-Z]|\d+)', (\d), (?:NULL|'[^']*'), '([A-Z])', '((?:[^']|'')*)'/g)]
  .map(([, code, level, category, title]) => ({ code, level: Number(level), category, title: sentence(title.replaceAll("''", "'")) }));
const at = (level) => rows.filter((row) => row.level === level);
const counts = [1, 2, 3, 4, 5].map((level) => at(level).length);
if (counts.join() !== "22,87,257,519,1559") throw new Error(`Jumlah kode tidak sama dengan Tabel 2.2.1 BPS: ${counts}`);

const dir = join(process.cwd(), "src/data/kbli");
const meta = {
  snapshotDate: "2026-12-28",
  edition: 2025,
  source: {
    title: "Klasifikasi Baku Lapangan Usaha Indonesia (KBLI) 2025",
    publisher: "Badan Pusat Statistik",
    regulation: "Peraturan BPS Nomor 7 Tahun 2025",
    url: sql.match(/https:\/\/www\.bps\.go\.id\/\S+\.html/)[0],
    sha256: sql.match(/SHA-256 PDF sumber: ([0-9a-f]{64})/)[1],
    retrievedAt: sql.match(/retrieved_at: (\d{4}-\d{2}-\d{2})/)[1],
  },
  categories: at(1).map(({ code, title }) => ({
    code,
    title,
    divisions: at(2).filter((row) => row.category === code).map((row) => ({ code: row.code, title: row.title })),
    total: at(5).filter((row) => row.category === code).length,
  })),
};
writeFileSync(join(dir, "meta.json"), `${JSON.stringify(meta, null, 1)}\n`);
writeFileSync(join(dir, "codes.json"), `[\n${at(5).map(({ code, title }) => JSON.stringify([code, title])).join(",\n")}\n]\n`);
console.log(`Menulis ${at(5).length} kode kelompok.`);
