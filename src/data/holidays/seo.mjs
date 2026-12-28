export const HOLIDAYS_BASE_PATH = "/libur-nasional";
export const HOLIDAYS_OG_IMAGE = "/og/banner_api-store.webp";
export const HOLIDAYS_API_PATH = "/api-store/national-holidays";
export const CEK_NIK_PATH = "/cek-nik";
export const CEK_NIK_OG_IMAGE = "/og/banner_api-store.webp";
export const NIK_API_PATH = "/api-store/nik-parser-indonesia";
export const NIK_BLOG_PATH = "/blog/arti-nik-ktp";
export const HOLIDAYS_BLOG_PATH = "/blog/api-hari-libur-nasional";

export const holidaysIndexPath = HOLIDAYS_BASE_PATH;
export const holidaysYearPath = (year) => `${HOLIDAYS_BASE_PATH}/${year}`;

export const holidaysIndexSeo = {
  title: "Hari Libur Nasional dan Cuti Bersama | Orvix",
  description: "Lihat hari libur nasional dan cuti bersama 2026 serta 2027 dari SKB 3 Menteri, termasuk rentetan libur dan contoh API.",
  keyword: "hari libur nasional, cuti bersama",
  image: HOLIDAYS_OG_IMAGE,
};

export const holidaysYearSeo = (year) => ({
  title: `Hari Libur Nasional ${year} dan Cuti Bersama | Orvix`,
  description: `Kalender hari libur nasional dan cuti bersama ${year} dari SKB 3 Menteri: tanggal, jenis hari, rentetan libur, dan contoh API.`,
  keyword: `hari libur nasional ${year}, cuti bersama ${year}`,
  image: HOLIDAYS_OG_IMAGE,
});

export const cekNikSeo = {
  title: "Cek Struktur NIK 16 Digit di Browser | Orvix",
  description: "Bedah 16 digit NIK di browser: kode wilayah, perkiraan tanggal lahir, dan jenis kelamin. Nomor tidak dikirim ke server Orvix.",
  keyword: "cek struktur nik, arti nik ktp",
  image: CEK_NIK_OG_IMAGE,
};
