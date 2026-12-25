export function slugify(name) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const ROMAN = {
  satu: "i", dua: "ii", tiga: "iii", empat: "iv", lima: "v",
  enam: "vi", tujuh: "vii", delapan: "viii", sembilan: "ix", sepuluh: "x",
};

const REGENCY_JOIN_ALIASES = {
  "16.02": "oganomeringilir",
  "75.04": "pahuwato",
};

export function normalizeJoinName(name) {
  let text = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\bkabupaten administrasi\b/g, "")
    .replace(/\bkota administrasi\b/g, "")
    .replace(/\bkabupaten\b/g, "")
    .replace(/\bkota\b/g, "")
    .replace(/\bkab\b\.?/g, "")
    .replace(/\badministrasi\b/g, "")
    .replace(/\bkep\b\.?/g, "kepulauan");
  if (text.includes("daerah khusus ibukota jakarta") || text.includes("dki jakarta")) text = "jakarta";
  return text
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .filter((word) => word !== "dan")
    .map((word) => ROMAN[word] ?? word)
    .join("");
}

export function parseWilayahRows(sql) {
  return [...sql.matchAll(/\('([^']+)','((?:[^'\\]|\\.)*)'\)/g)].map((match) => ({
    code: match[1],
    name: match[2].replace(/\\'/g, "'"),
  }));
}

export function parseRegencyRows(sql) {
  return [...sql.matchAll(/^\('([^']+)','((?:[^'\\]|\\.)*)','((?:[^'\\]|\\.)*)'/gm)].map((match) => ({
    code: match[1],
    name: match[2].replace(/\\'/g, "'"),
    capital: match[3].replace(/\\'/g, "'").trim(),
  }));
}

export function matchKodepos(rows, regencies, provinces, districts) {
  const provinceByJoin = new Map(provinces.map((province) => [normalizeJoinName(province.name), province.code]));
  const regencyByJoin = new Map();
  for (const regency of regencies) {
    const provinceCode = regency.code.split(".")[0];
    for (const joinName of [normalizeJoinName(regency.name), REGENCY_JOIN_ALIASES[regency.code]].filter(Boolean)) {
      regencyByJoin.set(`${provinceCode}|${joinName}`, regency.code);
    }
  }

  const districtKey = new Map();
  for (const district of districts) {
    const [provinceCode, regencyCode] = district.code.split(".");
    const regency = regencies.find((item) => item.code === `${provinceCode}.${regencyCode}`);
    const joinNames = new Set([normalizeJoinName(regency.name), REGENCY_JOIN_ALIASES[regency.code]].filter(Boolean));
    for (const joinName of joinNames) {
      const key = `${provinceCode}|${joinName}|${normalizeJoinName(district.name)}`;
      if (!districtKey.has(key)) districtKey.set(key, []);
      districtKey.get(key).push(district);
    }
  }

  const groups = new Map();
  for (const row of rows) {
    const provinceCode = provinceByJoin.get(normalizeJoinName(row.province));
    if (!provinceCode) continue;
    const regencyCode = regencyByJoin.get(`${provinceCode}|${normalizeJoinName(row.regency)}`);
    if (!regencyCode) continue;
    const key = `${provinceCode}|${normalizeJoinName(row.regency)}|${normalizeJoinName(row.district)}`;
    if (!groups.has(key)) groups.set(key, { district: row.district, codes: new Set() });
    const raw = String(row.code);
    if (/^\d{1,5}$/.test(raw)) groups.get(key).codes.add(raw.padStart(5, "0"));
  }

  const postalByDistrict = new Map();
  const stats = { matchedKeys: 0, ambiguousKeys: 0, unmatchedKeys: 0, matchedDistricts: 0 };
  for (const [key, group] of groups) {
    const candidates = districtKey.get(key);
    if (!candidates?.length) {
      stats.unmatchedKeys += 1;
      continue;
    }
    let chosen = null;
    if (candidates.length === 1) {
      chosen = candidates[0];
    } else {
      const rawName = group.district.trim().toLowerCase();
      const exact = candidates.filter((item) => item.name.trim().toLowerCase() === rawName);
      if (exact.length === 1) chosen = exact[0];
    }
    if (!chosen) {
      stats.ambiguousKeys += 1;
      continue;
    }
    stats.matchedKeys += 1;
    const codes = [...group.codes].sort();
    const existing = postalByDistrict.get(chosen.code);
    if (existing) {
      for (const code of codes) existing.add(code);
    } else {
      postalByDistrict.set(chosen.code, new Set(codes));
    }
  }

  const sorted = new Map();
  for (const [code, codes] of postalByDistrict) {
    sorted.set(code, [...codes].sort());
    stats.matchedDistricts += 1;
  }
  return { postalByDistrict: sorted, stats };
}

export function buildSlugMap(provinces, regencies) {
  const map = {};
  const sortedProvinces = [...provinces].sort((a, b) => a.code.localeCompare(b.code)).map((province) => ({
    ...province,
    slug: slugify(province.name),
  }));
  const provinceSlug = new Map(sortedProvinces.map((province) => [province.code, province.slug]));
  for (const province of sortedProvinces) map[province.code] = province.slug;
  for (const regency of [...regencies].sort((a, b) => a.code.localeCompare(b.code))) {
    const slug = slugify(regency.name);
    const provinceCode = regency.code.split(".")[0];
    const parentSlug = provinceSlug.get(provinceCode);
    if (!parentSlug) throw new Error(`Wilayah: induk untuk ${regency.code} tidak ditemukan`);
    map[regency.code] = slug;
  }
  return map;
}

export function buildSnapshot({ provinces, regencies, districts, kodeposRows, meta, existingSlugs = {}, existingRedirects = [] }) {
  if (!provinces.length) throw new Error("Wilayah snapshot: daftar provinsi kosong");
  const slugMap = buildSlugMap(provinces, regencies);
  const seenSlugs = new Set();
  for (const [code, slug] of Object.entries(slugMap)) {
    if (!slug) throw new Error(`Wilayah snapshot: slug kosong untuk kode ${code}`);
    if (seenSlugs.has(slug) && code.split(".").length <= 2) {
      if (code.split(".").length === 1) throw new Error(`Wilayah snapshot: slug provinsi duplikat ${slug}`);
    }
    seenSlugs.add(slug);
  }

  const { postalByDistrict, stats: matchStats } = matchKodepos(kodeposRows, regencies, provinces, districts);

  const provinceFiles = [];
  const indexRows = [];
  for (const province of [...provinces].sort((a, b) => a.code.localeCompare(b.code))) {
    const provinceRegencies = regencies
      .filter((regency) => regency.code.startsWith(province.code + "."))
      .sort((a, b) => a.code.localeCompare(b.code))
      .map((regency) => ({
        code: regency.code,
        name: regency.name,
        slug: slugMap[regency.code],
        type: regency.name.startsWith("Kota ") ? "kota" : "kabupaten",
        capital: regency.capital,
        districts: districts
          .filter((district) => district.code.startsWith(regency.code + "."))
          .sort((a, b) => a.code.localeCompare(b.code))
          .map((district) => ({
            code: district.code,
            name: district.name,
            postalCodes: postalByDistrict.get(district.code) ?? [],
          })),
      }));
    const kabupatenCount = provinceRegencies.filter((regency) => regency.type === "kabupaten").length;
    const kotaCount = provinceRegencies.length - kabupatenCount;
    const provinceFile = {
      code: province.code,
      name: province.name,
      slug: slugMap[province.code],
      capital: province.capital,
      regencies: provinceRegencies,
    };
    provinceFiles.push(provinceFile);
    indexRows.push({
      code: province.code,
      name: province.name,
      slug: provinceFile.slug,
      capital: province.capital,
      regencyCount: provinceRegencies.length,
      kabupatenCount,
      kotaCount,
      districtCount: provinceRegencies.reduce((sum, regency) => sum + regency.districts.length, 0),
    });
  }

  const slugs = Object.fromEntries(Object.entries(slugMap).sort(([a], [b]) => a.localeCompare(b)));
  const redirects = buildRedirects(existingSlugs, slugs, existingRedirects);
  return {
    meta: { ...meta, counts: { provinces: provinces.length, regencies: regencies.length, districts: districts.length } },
    index: { provinces: indexRows },
    provinces: provinceFiles,
    slugs,
    redirects,
    matchStats,
  };
}

export function buildRedirects(oldSlugs, newSlugs, existing = []) {
  const redirects = [...existing];
  const known = new Set(redirects.map((entry) => entry.source));
  const add = (source, destination) => {
    if (!known.has(source)) {
      redirects.push({ source, destination });
      known.add(source);
    }
  };
  const parentPath = (code, map) => {
    if (code.split(".").length === 1) return "/wilayah";
    const provinceCode = code.split(".")[0];
    const provinceSlug = map[provinceCode] ?? oldSlugs[provinceCode];
    return provinceSlug ? `/wilayah/${provinceSlug}` : "/wilayah";
  };
  for (const [code, oldSlug] of Object.entries(oldSlugs)) {
    if (!oldSlug) continue;
    const newSlug = newSlugs[code];
    if (newSlug === oldSlug) continue;
    const isProvince = code.split(".").length === 1;
    const oldProvince = isProvince ? oldSlug : oldSlugs[code.split(".")[0]];
    const source = isProvince ? `/wilayah/${oldSlug}` : `/wilayah/${oldProvince}/${oldSlug}`;
    const destination = isProvince ? "/wilayah" : parentPath(code, newSlugs);
    add(source, destination);
  }
  return redirects;
}

export function formatJson(value, indent = "") {
  if (Array.isArray(value)) {
    if (value.every((item) => item === null || typeof item !== "object")) {
      return JSON.stringify(value).replace(/","/g, '", "');
    }
    const inner = value.map((item) => indent + "  " + formatJson(item, indent + "  ")).join(",\n");
    return `[\n${inner}\n${indent}]`;
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value);
    if (!entries.length) return "{}";
    const inner = entries.map(([key, item]) => `${indent}  ${JSON.stringify(key)}: ${formatJson(item, indent + "  ")}`).join(",\n");
    return `{\n${inner}\n${indent}}`;
  }
  return JSON.stringify(value);
}
