export const BANKS_PATH = "/kode-bank";
export const BANKS_OG_IMAGE = "/og/banner_kode-bank.webp";
export const OMNIFLOW_MODULES = "https://omniflow.id/id/modules";

// Featured banks get their own page; everything else lives in the directory table.
export const featuredBanks = [
  { slug: "bri", short: "BRI", bic: "BRINIDJA", related: ["AGTBIDJA"] },
  { slug: "bca", short: "BCA", bic: "CENAIDJA", related: ["BBLUIDJA", "BSYAIDJA"], swiftPage: "https://www.bca.co.id/en/Individu/layanan/pengiriman-uang/Remittance/Inward-Remittance" },
  { slug: "mandiri", short: "Mandiri", bic: "BMRIIDJA", related: ["SIHBIDJ1"], swiftPage: "https://www.bankmandiri.co.id/en/web/guest/incoming-remittance" },
  { slug: "bni", short: "BNI", bic: "BNINIDJA", related: ["HBNIIDJA"] },
  { slug: "bsi", short: "BSI", bic: "BSMDIDJA", related: ["SWAGIDJ1", "BUTGIDJ1", "MUABIDJA"] },
];

export const bankPath = (slug) => `${BANKS_PATH}/${slug}`;

export const banksIndexSeo = (total) => ({
  title: `Kode Bank Transfer dan SWIFT ${total} Bank | Orvix`,
  description: `Cari kode bank 3 digit untuk transfer dan kode BIC/SWIFT ${total} bank di Indonesia, termasuk BRI, BCA, Mandiri, BNI, dan BSI, lengkap dengan sumbernya.`,
  keyword: "kode bank transfer, kode bank",
  image: BANKS_OG_IMAGE,
});

export const bankSeo = ({ short }, { code, bic }) => ({
  title: `Kode Bank ${short} ${code} dan Kode SWIFT ${bic} | Orvix`,
  description: `Kode bank ${short} untuk transfer adalah ${code}, dan kode SWIFT-nya ${bic}. Lihat cara memakainya di ATM, mobile banking, dan kiriman luar negeri.`,
  keyword: `kode bank ${short.toLowerCase()}, kode swift ${short.toLowerCase()}`,
  image: BANKS_OG_IMAGE,
});
