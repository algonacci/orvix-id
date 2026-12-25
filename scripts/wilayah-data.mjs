import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { slugify } from "./wilayah-model.mjs";

// Astro bundles this module, so a path from import.meta.url would point into the build output.
const DEFAULT_DIR = join(process.cwd(), "src/data/wilayah");

function readJsonFile(path, label) {
  if (!existsSync(path)) throw new Error(`Wilayah snapshot tidak ditemukan: ${label} (${path})`);
  const text = readFileSync(path, "utf8").trim();
  if (!text) throw new Error(`Wilayah snapshot kosong: ${label} (${path})`);
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`Wilayah snapshot rusak: ${label} bukan JSON valid (${error.message})`);
  }
}

export function validateWilayahSnapshot({ meta, index, provinces, slugs }) {
  const fail = (message) => {
    throw new Error(`Wilayah snapshot tidak cocok skema: ${message}`);
  };
  if (!meta || typeof meta !== "object") fail("meta.json harus berupa objek");
  if (typeof meta.snapshotDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(meta.snapshotDate)) fail("snapshotDate harus berformat YYYY-MM-DD");
  if (typeof meta.reference !== "string" || !meta.reference.trim()) fail("reference wajib diisi");
  for (const source of ["wilayah", "kodepos"]) {
    const item = meta.sources?.[source];
    if (!item || !item.repo || !item.commit || !item.license) fail(`sources.${source} harus memuat repo, commit, dan license`);
  }

  if (!Array.isArray(provinces) || provinces.length === 0) fail("daftar provinsi kosong");
  if (!index || !Array.isArray(index.provinces) || index.provinces.length === 0) fail("index.json daftar provinsi kosong");
  if (!slugs || typeof slugs !== "object" || Array.isArray(slugs)) fail("slugs.json harus berupa objek");

  const provinceCodes = new Set();
  const regencyCodes = new Set();
  const districtCodes = new Set();
  const slugValues = new Set();
  const pathValues = new Set();
  const expectedSlugs = {};
  const indexByCode = new Map(index.provinces.map((province) => [province.code, province]));
  if (indexByCode.size !== index.provinces.length) fail("kode provinsi duplikat di index.json");

  const provinceSlugByCode = new Map();
  for (const province of provinces) {
    if (!province || typeof province !== "object") fail("record provinsi tidak valid");
    if (typeof province.code !== "string" || !/^\d{2}$/.test(province.code)) fail(`kode provinsi tidak valid: ${province.code}`);
    if (provinceCodes.has(province.code)) fail(`kode provinsi duplikat: ${province.code}`);
    provinceCodes.add(province.code);
    if (typeof province.name !== "string" || !province.name.trim()) fail(`nama provinsi kosong: ${province.code}`);
    if (typeof province.slug !== "string" || province.slug !== slugify(province.name)) fail(`slug provinsi tidak cocok: ${province.code}`);
    if (typeof province.capital !== "string" || !province.capital.trim()) fail(`ibukota provinsi kosong: ${province.code}`);
    if (slugValues.has(province.slug)) fail(`slug duplikat: ${province.slug}`);
    slugValues.add(province.slug);
    provinceSlugByCode.set(province.code, province.slug);
    expectedSlugs[province.code] = province.slug;
    if (!Array.isArray(province.regencies) || province.regencies.length === 0) fail(`daftar kabupaten/kota kosong: ${province.code}`);

    let kabupatenCount = 0;
    let kotaCount = 0;
    let districtCount = 0;
    for (const regency of province.regencies) {
      if (!regency || typeof regency !== "object") fail(`record kabupaten/kota tidak valid di ${province.code}`);
      if (typeof regency.code !== "string" || !/^\d{2}\.\d{2}$/.test(regency.code) || !regency.code.startsWith(province.code + ".")) {
        fail(`kode kabupaten/kota tidak valid: ${regency.code}`);
      }
      if (regencyCodes.has(regency.code)) fail(`kode kabupaten/kota duplikat: ${regency.code}`);
      regencyCodes.add(regency.code);
      if (typeof regency.name !== "string" || !regency.name.trim()) fail(`nama kabupaten/kota kosong: ${regency.code}`);
      if (typeof regency.slug !== "string" || regency.slug !== slugify(regency.name)) fail(`slug kabupaten/kota tidak cocok: ${regency.code}`);
      if (slugValues.has(regency.slug)) fail(`slug duplikat: ${regency.slug}`);
      slugValues.add(regency.slug);
      const fullPath = `${province.slug}/${regency.slug}`;
      if (pathValues.has(fullPath)) fail(`path duplikat: ${fullPath}`);
      pathValues.add(fullPath);
      if (regency.type !== (regency.name.startsWith("Kota ") ? "kota" : "kabupaten")) fail(`tipe kabupaten/kota tidak cocok: ${regency.code}`);
      if (regency.type === "kota") kotaCount += 1;
      else kabupatenCount += 1;
      if (typeof regency.capital !== "string" || regency.capital !== regency.capital.trim()) fail(`ibukota kabupaten/kota bukan string atau punya spasi di tepi: ${regency.code}`);
      expectedSlugs[regency.code] = regency.slug;
      if (!Array.isArray(regency.districts) || regency.districts.length === 0) fail(`daftar kecamatan kosong: ${regency.code}`);
      for (const district of regency.districts) {
        if (!district || typeof district !== "object") fail(`record kecamatan tidak valid di ${regency.code}`);
        if (typeof district.code !== "string" || !/^\d{2}\.\d{2}\.\d{2}$/.test(district.code) || !district.code.startsWith(regency.code + ".")) {
          fail(`kode kecamatan tidak valid: ${district.code}`);
        }
        if (districtCodes.has(district.code)) fail(`kode kecamatan duplikat: ${district.code}`);
        districtCodes.add(district.code);
        if (typeof district.name !== "string" || !district.name.trim()) fail(`nama kecamatan kosong: ${district.code}`);
        if (!Array.isArray(district.postalCodes)) fail(`postalCodes bukan array: ${district.code}`);
        let previousCode = "";
        for (const postalCode of district.postalCodes) {
          if (typeof postalCode !== "string" || !/^\d{5}$/.test(postalCode)) fail(`kode pos tidak valid: ${district.code} (${postalCode})`);
          if (previousCode && postalCode <= previousCode) fail(`kode pos harus unik dan terurut: ${district.code}`);
          previousCode = postalCode;
        }
        districtCount += 1;
      }
    }

    const indexRow = indexByCode.get(province.code);
    if (!indexRow) fail(`provinsi ${province.code} tidak ada di index.json`);
    if (indexRow.name !== province.name || indexRow.slug !== province.slug) fail(`index.json tidak cocok untuk provinsi ${province.code}`);
    if (indexRow.regencyCount !== province.regencies.length || indexRow.kabupatenCount !== kabupatenCount || indexRow.kotaCount !== kotaCount || indexRow.districtCount !== districtCount) {
      fail(`jumlah wilayah di index.json tidak cocok untuk provinsi ${province.code}`);
    }
  }
  for (const code of indexByCode.keys()) {
    if (!provinceCodes.has(code)) fail(`provinsi ${code} di index.json tidak punya file data`);
  }

  const slugKeys = Object.keys(slugs);
  if (slugKeys.length !== Object.keys(expectedSlugs).length) fail("jumlah entri slugs.json tidak cocok dengan snapshot");
  for (const [code, slug] of Object.entries(expectedSlugs)) {
    if (slugs[code] !== slug) fail(`slug untuk kode ${code} tidak cocok dengan slugs.json`);
  }
  const seenSlugValues = new Set();
  for (const slug of Object.values(slugs)) {
    if (seenSlugValues.has(slug)) fail(`nilai slug duplikat di slugs.json: ${slug}`);
    seenSlugValues.add(slug);
  }
  return { meta, index, provinces, slugs };
}

export function loadWilayahSnapshot(dir = DEFAULT_DIR) {
  const meta = readJsonFile(join(dir, "meta.json"), "meta.json");
  const index = readJsonFile(join(dir, "index.json"), "index.json");
  const slugs = readJsonFile(join(dir, "slugs.json"), "slugs.json");
  const provincesDir = join(dir, "provinces");
  if (!existsSync(provincesDir)) throw new Error(`Wilayah snapshot tidak ditemukan: direktori provinces (${provincesDir})`);
  const files = readdirSync(provincesDir).filter((name) => name.endsWith(".json")).sort();
  if (!files.length) throw new Error(`Wilayah snapshot kosong: direktori provinces (${provincesDir})`);
  if (!Array.isArray(index.provinces)) throw new Error("Wilayah snapshot tidak cocok skema: index.json harus memuat provinces");
  const provinces = [];
  for (const row of index.provinces) {
    if (!row || typeof row.slug !== "string" || !row.slug) throw new Error("Wilayah snapshot tidak cocok skema: entri provinces tanpa slug");
    const province = readJsonFile(join(provincesDir, `${row.slug}.json`), `provinces/${row.slug}.json`);
    if (province.code !== row.code) throw new Error(`Wilayah snapshot tidak cocok skema: kode provinces/${row.slug}.json tidak cocok index.json`);
    provinces.push(province);
  }
  const knownFiles = new Set(index.provinces.map((row) => `${row.slug}.json`));
  for (const file of files) {
    if (!knownFiles.has(file)) throw new Error(`Wilayah snapshot tidak cocok skema: file provinsi tidak dikenal ${file}`);
  }
  return validateWilayahSnapshot({ meta, index, provinces, slugs });
}

export function wilayahPathList(snapshot) {
  const paths = ["/wilayah"];
  for (const province of snapshot.provinces) {
    paths.push(`/wilayah/${province.slug}`);
    for (const regency of province.regencies) paths.push(`/wilayah/${province.slug}/${regency.slug}`);
  }
  return paths;
}
