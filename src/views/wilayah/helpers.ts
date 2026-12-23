import { WILAYAH_BASE_PATH, provincePath, regencyPath } from "@/data/wilayah/seo.mjs";
import type { Province, Regency } from "@/data/wilayah/types";

const API_BASE = "https://api.orvix.id/v1";

export function curlExample(endpoint: string) {
  return `curl "${API_BASE}${endpoint}" \\\n  -H "Authorization: Bearer $ORVIX_API_KEY"`;
}

export function formatCount(value: number) {
  return new Intl.NumberFormat("id-ID").format(value);
}

export const indexBreadcrumb = [
  { name: "Beranda", path: "/" },
  { name: "Wilayah", path: WILAYAH_BASE_PATH },
];

export const provinceBreadcrumb = (province: Province) => [
  ...indexBreadcrumb,
  { name: province.name, path: provincePath(province) },
];

export const regencyBreadcrumb = (province: Province, regency: Regency) => [
  ...provinceBreadcrumb(province),
  { name: regency.name, path: regencyPath(province, regency) },
];
