import { loadBanks } from "../../../scripts/directory-data.mjs";
import { BANKS_PATH, bankPath, featuredBanks } from "@/data/banks/seo.mjs";

export type Bank = { code: string; bic: string; name: string; alias?: string };
export type FeaturedBank = { slug: string; short: string; bic: string; related: string[]; swiftPage?: string };

export const snapshot = loadBanks();
export const banks = snapshot.banks as Bank[];
export const featured = featuredBanks as FeaturedBank[];
export const bankByBic = (bic: string) => banks.find((bank) => bank.bic === bic)!;

export const banksBreadcrumb = [
  { name: "Beranda", path: "/" },
  { name: "Kode bank", path: BANKS_PATH },
];
export const bankBreadcrumb = ({ slug, short }: FeaturedBank) => [...banksBreadcrumb, { name: short, path: bankPath(slug) }];
