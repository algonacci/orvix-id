// Build-time metadata registry: non-wilayah pages plus generated wilayah pages.
import { aliases, canonicalPath, getPost, metadata as baseMetadata, posts, SITE } from "./seo-base.mjs";
import { loadWilayahSnapshot } from "./wilayah-data.mjs";
import { provincePath, regencyPath, regencySeo, provinceSeo, wilayahIndexSeo } from "../src/data/wilayah/seo.mjs";
import { cekNikSeo, holidaysIndexSeo, holidaysYearPath, holidaysYearSeo } from "../src/data/holidays/seo.mjs";
import { loadHolidaySnapshot } from "./holidays-data.mjs";
import { bankPath, banksIndexSeo, BANKS_PATH, bankSeo, featuredBanks } from "../src/data/banks/seo.mjs";
import { KBLI_PATH, kbliSeo } from "../src/data/kbli/seo.mjs";
import { loadBanks, loadKbli } from "./directory-data.mjs";

export { aliases, canonicalPath, getPost, posts, SITE };
export const wilayahSnapshot = loadWilayahSnapshot();

const page = (title, description, image, keyword) => ({ title, description, image, keyword });
export const wilayahMetadata = {};
const indexSeo = wilayahIndexSeo(wilayahSnapshot.index);
wilayahMetadata["/wilayah"] = page(indexSeo.title, indexSeo.description, indexSeo.image, indexSeo.keyword);
for (const province of wilayahSnapshot.provinces) {
  const provinceMeta = provinceSeo(province, province);
  wilayahMetadata[provincePath(province)] = page(provinceMeta.title, provinceMeta.description, provinceMeta.image, provinceMeta.keyword);
  for (const regency of province.regencies) {
    const regencyMeta = regencySeo(regency, province);
    wilayahMetadata[regencyPath(province, regency)] = page(regencyMeta.title, regencyMeta.description, regencyMeta.image, regencyMeta.keyword);
  }
}

export const holidaySnapshot = loadHolidaySnapshot();
export const publicDataMetadata = {
  "/libur-nasional": page(holidaysIndexSeo.title, holidaysIndexSeo.description, holidaysIndexSeo.image, holidaysIndexSeo.keyword),
  ...Object.fromEntries(holidaySnapshot.meta.years.map((year) => {
    const seo = holidaysYearSeo(year);
    return [holidaysYearPath(year), page(seo.title, seo.description, seo.image, seo.keyword)];
  })),
  "/cek-nik": page(cekNikSeo.title, cekNikSeo.description, cekNikSeo.image, cekNikSeo.keyword),
};

export const bankSnapshot = loadBanks();
export const kbliSnapshotDate = loadKbli().meta.snapshotDate;
const fromSeo = ({ title, description, image, keyword }) => page(title, description, image, keyword);
export const directoryMetadata = {
  [BANKS_PATH]: fromSeo(banksIndexSeo(bankSnapshot.banks.length)),
  ...Object.fromEntries(featuredBanks.map((bank) => [bankPath(bank.slug), fromSeo(bankSeo(bank, bankSnapshot.banks.find(({ bic }) => bic === bank.bic)))])),
  [KBLI_PATH]: fromSeo(kbliSeo),
};

export const metadata = { ...baseMetadata, ...publicDataMetadata, ...directoryMetadata, ...wilayahMetadata };

export function getMetadata(path) {
  return metadata[canonicalPath(path)] ?? metadata["/404"];
}
