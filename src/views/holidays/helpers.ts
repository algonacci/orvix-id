import { HOLIDAYS_BASE_PATH, holidaysYearPath } from "@/data/holidays/seo.mjs";

export const holidaysIndexBreadcrumb = [
  { name: "Beranda", path: "/" },
  { name: "Libur nasional", path: HOLIDAYS_BASE_PATH },
];

export const holidaysYearBreadcrumb = (year: number) => [
  ...holidaysIndexBreadcrumb,
  { name: String(year), path: holidaysYearPath(year) },
];

export const cekNikBreadcrumb = [
  { name: "Beranda", path: "/" },
  { name: "Cek NIK", path: "/cek-nik" },
];
