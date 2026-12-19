import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildSnapshot,
  formatJson,
  parseRegencyRows,
  parseWilayahRows,
} from "./wilayah-model.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DATA_DIR = join(ROOT, "src/data/wilayah");

const WILAYAH_REPO = "cahyadsn/wilayah";
const WILAYAH_COMMIT = "9234574b241218d2f6063bfa3893da9e5239d8d3";
const KODEPOS_REPO = "sooluh/kodepos";
const KODEPOS_COMMIT = "dd6d45b5b203a34dbf9064232a4f19cedbd450f7";
const REFERENCE = "Kepmendagri No. 300.2.2-2430 Tahun 2025";

const raw = (repo, commit, path) => `https://raw.githubusercontent.com/${repo}/${commit}/${path}`;

async function fetchText(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Wilayah snapshot: gagal mengunduh ${url} (HTTP ${response.status})`);
  return response.text();
}

function readJson(path, fallback) {
  if (!existsSync(path)) return fallback;
  const text = readFileSync(path, "utf8").trim();
  if (!text) return fallback;
  return JSON.parse(text);
}

function buildFromSql(wilayahSql, regencySql, kodeposText, meta, existingSlugs, existingRedirects) {
  const rows = parseWilayahRows(wilayahSql);
  const level12 = parseRegencyRows(regencySql);
  const provinces = level12.filter((row) => row.code.split(".").length === 1);
  const regencies = level12.filter((row) => row.code.split(".").length === 2);
  const districts = rows.filter((row) => row.code.split(".").length === 3);
  if (provinces.length !== 38) throw new Error(`Wilayah snapshot: jumlah provinsi ${provinces.length}, harus 38`);
  if (regencies.length !== 514) throw new Error(`Wilayah snapshot: jumlah kabupaten/kota ${regencies.length}, harus 514`);
  const kodeposRows = JSON.parse(kodeposText);
  if (!Array.isArray(kodeposRows) || !kodeposRows.length) throw new Error("Wilayah snapshot: data kodepos kosong");
  return buildSnapshot({ provinces, regencies, districts, kodeposRows, meta, existingSlugs, existingRedirects });
}

async function main() {
  const snapshotDate = process.env.WILAYAH_SNAPSHOT_DATE || new Date().toISOString().slice(0, 10);
  const meta = {
    snapshotDate,
    reference: REFERENCE,
    sources: {
      wilayah: {
        repo: WILAYAH_REPO,
        url: `https://github.com/${WILAYAH_REPO}`,
        commit: WILAYAH_COMMIT,
        license: "MIT",
        files: ["db/wilayah.sql", "db/wilayah_level_1_2.sql"],
      },
      kodepos: {
        repo: KODEPOS_REPO,
        url: `https://github.com/${KODEPOS_REPO}`,
        commit: KODEPOS_COMMIT,
        license: "Apache-2.0",
        files: ["data/kodepos.json"],
      },
    },
  };
  console.log("Mengunduh sumber data wilayah…");
  const [wilayahSql, regencySql, kodeposText] = await Promise.all([
    fetchText(raw(WILAYAH_REPO, WILAYAH_COMMIT, "db/wilayah.sql")),
    fetchText(raw(WILAYAH_REPO, WILAYAH_COMMIT, "db/wilayah_level_1_2.sql")),
    fetchText(raw(KODEPOS_REPO, KODEPOS_COMMIT, "data/kodepos.json")),
  ]);

  const existingSlugs = readJson(join(DATA_DIR, "slugs.json"), {});
  const existingRedirects = readJson(join(DATA_DIR, "redirects.json"), []);
  const snapshot = buildFromSql(wilayahSql, regencySql, kodeposText, meta, existingSlugs, existingRedirects);

  mkdirSync(join(DATA_DIR, "provinces"), { recursive: true });
  writeFileSync(join(DATA_DIR, "meta.json"), formatJson(snapshot.meta) + "\n", "utf8");
  writeFileSync(join(DATA_DIR, "index.json"), formatJson(snapshot.index) + "\n", "utf8");
  writeFileSync(join(DATA_DIR, "slugs.json"), formatJson(snapshot.slugs) + "\n", "utf8");
  writeFileSync(join(DATA_DIR, "redirects.json"), formatJson(snapshot.redirects) + "\n", "utf8");
  const activeFiles = new Set();
  for (const province of snapshot.provinces) {
    const filename = `${province.slug}.json`;
    activeFiles.add(filename);
    writeFileSync(join(DATA_DIR, "provinces", filename), formatJson(province) + "\n", "utf8");
  }
  for (const filename of readdirSync(join(DATA_DIR, "provinces"))) {
    if (!activeFiles.has(filename)) {
      rmSync(join(DATA_DIR, "provinces", filename), { force: true });
      console.log(`Menghapus file provinsi lama: ${filename}`);
    }
  }
  const districtTotal = snapshot.provinces.reduce((sum, province) => sum + province.regencies.reduce((n, regency) => n + regency.districts.length, 0), 0);
  const withCodes = snapshot.provinces.reduce((sum, province) => sum + province.regencies.reduce((n, regency) => n + regency.districts.filter((district) => district.postalCodes.length).length, 0), 0);
  console.log(`Snapshot ${snapshotDate}: ${snapshot.provinces.length} provinsi, ${snapshot.meta.counts.regencies} kabupaten/kota, ${districtTotal} kecamatan (${withCodes} dengan kode pos).`);
  console.log(`Kodepos: ${snapshot.matchStats.matchedKeys} grup cocok, ${snapshot.matchStats.ambiguousKeys} ambigu, ${snapshot.matchStats.unmatchedKeys} tanpa pasangan.`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
