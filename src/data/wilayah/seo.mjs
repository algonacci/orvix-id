export const WILAYAH_BASE_PATH = "/wilayah";
export const WILAYAH_OG_IMAGE = "/og/banner_api-store.webp";
export const WILAYAH_API_PATH = "/api-store/regional-indonesia";

export const provincePath = (province) => `${WILAYAH_BASE_PATH}/${province.slug}`;
export const regencyPath = (province, regency) => `${WILAYAH_BASE_PATH}/${province.slug}/${regency.slug}`;
export const regencyApiId = (regency) => regency.code.replace(/\./g, "");

export function plus(n) {
  return `${n} provinsi`;
}

function adminShortName(name) {
  return name.replace(/^(Kabupaten|Kota) Administrasi /, "$1 ");
}

function firstFitting(candidates, limit) {
  for (const candidate of candidates) {
    if (candidate.length <= limit) return candidate;
  }
  return candidates[candidates.length - 1].slice(0, limit);
}

export function wilayahIndexSeo(index) {
  const totalRegencies = index.provinces.reduce((sum, province) => sum + province.regencyCount, 0);
  const totalDistricts = index.provinces.reduce((sum, province) => sum + province.districtCount, 0);
  return {
    title: "Daftar Provinsi Indonesia — Kode Wilayah & Kode Pos | Orvix",
    description: firstFitting([
      `Daftar ${index.provinces.length} provinsi Indonesia dengan ${totalRegencies} kabupaten/kota dan ${totalDistricts} kecamatan: kode wilayah, kode pos, dan contoh API Regional Indonesia.`,
      `Daftar ${index.provinces.length} provinsi Indonesia: kode wilayah, kabupaten/kota, kecamatan, kode pos, dan contoh API Regional Indonesia.`,
      `Daftar ${index.provinces.length} provinsi di Indonesia lengkap dengan kode wilayah dan kode pos.`,
    ], 155),
    keyword: "daftar provinsi indonesia, kode wilayah, kode pos",
    image: WILAYAH_OG_IMAGE,
  };
}

export function provinceSeo(province, provinceData) {
  const { name, code } = province;
  const regencyCount = provinceData.regencies.length;
  const kabupatenCount = provinceData.regencies.filter((regency) => regency.type === "kabupaten").length;
  const kotaCount = regencyCount - kabupatenCount;
  return {
    title: firstFitting([
      `Kabupaten & Kota di ${name} — Kode Pos | Orvix`,
      `Kabupaten & Kota di ${name} | Orvix`,
      `Wilayah & Kode Pos ${name} | Orvix`,
      `Daftar Wilayah ${name} | Orvix`,
    ], 60),
    description: firstFitting([
      `Daftar ${regencyCount} kabupaten/kota (${kabupatenCount} kabupaten, ${kotaCount} kota) di ${name}: kode wilayah, ibukota, kecamatan, kode pos, dan contoh API Regional Indonesia.`,
      `Daftar ${regencyCount} kabupaten/kota di ${name} (kode ${code}): kode wilayah, ibukota, kecamatan, kode pos, dan contoh API Regional Indonesia.`,
      `Daftar ${regencyCount} kabupaten/kota di ${name} (kode ${code}), kode wilayah, ibukota, dan kode pos.`,
    ], 155),
    keyword: `daftar kabupaten kota ${name.toLowerCase()}, kode pos ${name.toLowerCase()}, kode wilayah ${name.toLowerCase()}`,
    image: WILAYAH_OG_IMAGE,
  };
}

export function regencySeo(regency, province) {
  const shortName = adminShortName(regency.name);
  const bareName = shortName.replace(/^(Kabupaten|Kota) /, "");
  const districtCount = regency.districts.length;
  const capital = regency.capital ? ` dan ibukota ${regency.capital}` : "";
  return {
    title: firstFitting([
      `Kode Pos ${regency.name} & Kecamatan | Orvix`,
      `Kode Pos ${shortName} & Kecamatan | Orvix`,
      `Kode Pos ${bareName} & Kecamatan | Orvix`,
      `Kode Pos ${shortName} | Orvix`,
      `Kode Pos ${bareName} | Orvix`,
      `${regency.name} | Orvix`,
    ], 60),
    description: firstFitting([
      `Kode pos ${regency.name} (${province.name}) untuk ${districtCount} kecamatan (kode ${regency.code})${capital}. Lengkap dengan contoh API Regional Indonesia.`,
      `Kode pos ${regency.name} (${province.name}): daftar ${districtCount} kecamatan (kode ${regency.code})${capital}. Contoh API Regional Indonesia.`,
      `Kode pos ${regency.name} (${province.name}), daftar ${districtCount} kecamatan (kode ${regency.code}), dan contoh API Regional Indonesia.`,
      `Kode pos ${regency.name} (${province.name}) lengkap untuk ${districtCount} kecamatan (kode ${regency.code}).`,
    ], 155),
    keyword: `kode pos ${regency.name.toLowerCase()}, kode pos ${bareName.toLowerCase()}, kecamatan ${regency.name.toLowerCase()}`,
    image: WILAYAH_OG_IMAGE,
  };
}

export function attributionText(meta) {
  const { wilayah, kodepos } = meta.sources;
  return `Data wilayah berdasarkan ${meta.reference}, diolah dari ${wilayah.repo} (${wilayah.license}) dan ${kodepos.repo} (${kodepos.license}). Snapshot ${meta.snapshotDate}.`;
}
