import catalog from "./apiCatalog.json";
import type { LucideIcon } from "lucide-react";
import { BarChart3, Bot, Boxes, Container, Database, Globe, HardDrive, Image, KeyRound, Layers, Rocket, Terminal, Zap } from "lucide-react";
import { aiPlan, aiPlanModelFamilies, apiStorePricing, codingPlan, communityCampaignName, docsUrl, domainTldCount, formatIdr, formatNumber, formatTokens, formatValidity, imageCredits, modelCount, modelFamilies, platformUrl, pricingCopy, startingPriceIdr, tokenPlans } from "./pricing";

type ProductBase = {
  id: string;
  name: string;
  short: string;
  tagline: string;
  description: string;
  points: string[];
  icon: LucideIcon;
  accent: string;
  path?: string;
};
export type PlatformProduct = ProductBase & (
  | { status: "live"; platformUrl: string }
  | { status: "segera"; platformUrl?: never }
);
type ApiBase = {
  name: string;
  title: string;
  keyword: string;
  description: string;
  scope: string;
  endpoint: string;
  source: string;
  related: string[];
  path: string;
  docsUrl: string;
  platformUrl: string;
  requestsPerMinute: number;
  priceIdr: number;
};
export type DocumentApi = ApiBase & {
  group: "document";
  id: keyof typeof catalog.document;
  method: "POST";
};
export type DataApi = ApiBase & {
  group: "data";
  id: keyof typeof catalog.data;
  method: "GET" | "POST";
  query?: string;
  usage: string;
  disclaimer?: string;
  sharedQuota?: boolean;
};
export type StoreApi = DocumentApi | DataApi;

const storeUrl = `${platformUrl}/api-store`;
const storeDocs = `${docsUrl}/api-store`;
const apiLinks = (id: string) => ({ path: `/api-store/${id}`, docsUrl: `${storeDocs}/${id}`, platformUrl: storeUrl });
export const documentApis = (Object.keys(catalog.document) as DocumentApi["id"][]).map((id): DocumentApi => ({
  id, ...catalog.document[id], ...apiLinks(id), group: "document", method: "POST", source: "Orvix",
  requestsPerMinute: apiStorePricing.requestsPerMinute.document, priceIdr: apiStorePricing.pricePerSuccessIdr,
}));
export const dataApis = (Object.keys(catalog.data) as DataApi["id"][]).map((id): DataApi => ({
  id, ...catalog.data[id], ...apiLinks(id), group: "data", method: id === "nik-parser-indonesia" ? "POST" : "GET",
  requestsPerMinute: apiStorePricing.requestsPerMinute.data, priceIdr: 0,
}));
export const apiCatalog: StoreApi[] = [...documentApis, ...dataApis];
export const apiStore = {
  count: apiCatalog.length,
  priceLabel: `${formatIdr(apiStorePricing.pricePerSuccessIdr)} per ekstraksi berhasil`,
  description: `Ubah foto KTP, kartu NPWP, dan CV PDF menjadi JSON. Untuk data Indonesia, pilih dari ${formatNumber(dataApis.length)} API gratis, mulai dari wilayah hingga perguruan tinggi.`,
  platformUrl: storeUrl,
  docsUrl: storeDocs,
};

export const platformProducts: PlatformProduct[] = [
  { id: "ai-gateway", name: "Orvix AI Gateway", short: "AI Gateway", tagline: "Satu API key untuk banyak model.",
    description: `Akses ${formatNumber(modelCount)} model melalui API kompatibel OpenAI, dengan failover otomatis dan penggunaan per proyek.`,
    points: ["OpenAI-compatible", "Failover otomatis", "orvix/auto"], icon: Bot, accent: "bg-svc-indigo", status: "live", path: "/ai-gateway", platformUrl: `${platformUrl}/models` },
  { id: "token-plan", name: "Token Plan", short: "Token Plan", tagline: pricingCopy.startingPrice,
    description: "Paket token dalam rupiah. Pemakaian mengikuti tarif model yang Anda pilih.",
    points: ["Paket dengan masa berlaku", "Pilihan tanpa kedaluwarsa", "Tarif per model"], icon: Zap, accent: "bg-svc-amber", status: "live", path: "/token-plan", platformUrl: `${platformUrl}/token-plan` },
  { id: "ai-plan", name: aiPlan.name, short: "AI Plan", tagline: aiPlan.tagline,
    description: `${pricingCopy.aiPlanPrice}. ${pricingCopy.fairUse}`, points: ["Fair use", aiPlan.lineupNote], icon: Bot, accent: "bg-svc-blue", status: "live", path: "/ai-plan", platformUrl: aiPlan.platformUrl },
  { id: "coding-plan", name: codingPlan.name, short: "Coding Plan", tagline: "Paket khusus coding agent.",
    description: `${formatTokens(codingPlan.tokens)} melalui endpoint coding khusus.`, points: ["OpenCode", "Pi", "omp"], icon: Terminal, accent: "bg-svc-purple", status: "live", path: "/coding", platformUrl: codingPlan.platformUrl },
  { id: "image-credits", name: imageCredits.name, short: "Image Credits", tagline: "Kredit untuk pembuatan gambar.",
    description: pricingCopy.imageCreditsPrice, points: modelFamilies.image, icon: Image, accent: "bg-svc-indigo", status: "live", path: "/harga", platformUrl: imageCredits.platformUrl },
  { id: "api-store", name: "API Store", short: "API Store", tagline: "Ekstraksi dokumen dan data Indonesia.",
    description: apiStore.description, points: [apiStore.priceLabel, "API data gratis"], icon: Boxes, accent: "bg-svc-cyan", status: "live", path: "/api-store", platformUrl: apiStore.platformUrl },
  { id: "domain", name: "Domain", short: "Domain", tagline: "Daftarkan domain dari saldo Orvix.",
    description: `Pilihan ${formatNumber(domainTldCount)} TLD. Periksa harga terbaru di platform.`, points: ["Dibayar dari saldo Orvix", "Dikelola melalui akun Orvix"], icon: Globe, accent: "bg-svc-blue", status: "live", path: "/domain", platformUrl: `${platformUrl}/domains` },
  ...([
    { id: "omd", name: "Orvix Managed Database", short: "OMD", icon: Database, accent: "bg-svc-cyan" },
    { id: "deploy", name: "Orvix Deploy", short: "Deploy", icon: Rocket, accent: "bg-svc-blue" },
    { id: "object-storage", name: "Orvix Object Storage", short: "OOS", icon: HardDrive, accent: "bg-svc-purple" },
    { id: "redis", name: "Orvix Managed Redis", short: "OMR", icon: Zap, accent: "bg-svc-amber" },
    { id: "container-engine", name: "Orvix Container Engine", short: "Container", icon: Container, accent: "bg-svc-cyan" },
    { id: "functions", name: "Orvix Functions", short: "Functions", icon: Boxes, accent: "bg-svc-indigo" },
    { id: "queue", name: "Orvix Queue", short: "Queue", icon: Layers, accent: "bg-svc-blue" },
    { id: "auth", name: "Orvix Auth", short: "Auth", icon: KeyRound, accent: "bg-svc-red" },
    { id: "observability", name: "Orvix Observability", short: "Observability", icon: BarChart3, accent: "bg-svc-purple" },
  ].map((product) => ({ ...product, status: "segera" as const, tagline: "Segera hadir", description: "Masuk roadmap Orvix Cloud Platform. Belum tersedia untuk digunakan.", points: [] }))),
];
export const liveProducts = platformProducts.filter((product) => product.status === "live");
export const liveProductIds = liveProducts.map((product) => product.id);
/** Compatibility name for existing components; status values are now live | segera. */
export const availableProducts = liveProducts;
export const roadmapProducts = platformProducts.filter((product) => product.status === "segera");
export const heroProducts = liveProducts;
export const heroBadges = heroProducts.map((product) => product.short);
export const gatewayFeatures = [
  { title: "OpenAI-compatible", description: "Gunakan pola API kompatibel OpenAI untuk mengakses model melalui API key Orvix." },
  { title: "Failover otomatis", description: "Gateway dapat berpindah rute ketika suatu rute gagal." },
  { title: "orvix/auto", description: "Biarkan gateway memilih model melalui orvix/auto." },
  { title: "Bring your own key", description: "Gunakan opsi BYOK untuk membawa API key Anda sendiri." },
  { title: "Playground", description: "Coba model melalui playground sebelum mengintegrasikannya ke aplikasi." },
  { title: "Penggunaan per proyek", description: "Lihat pemakaian AI berdasarkan proyek." },
];
export const gatewayLinks = { models: `${platformUrl}/models`, playground: `${platformUrl}/playground`, apiKeys: `${platformUrl}/api-keys`, docs: docsUrl };
/** Publicly verified at docs.orvix.id/quickstart and /models, 2026-10-15. */
export const gatewayIntegration = {
  baseUrl: "https://api.orvix.id/v1",
  model: "orvix/auto",
  apiKeyPlaceholder: "YOUR_ORVIX_API_KEY",
  quickstartUrl: `${docsUrl}/quickstart`,
  modelsDocsUrl: `${docsUrl}/models`,
};
export const apiBasePath = new URL(gatewayIntegration.baseUrl).pathname;
export const chatCurl = (model: string) => `curl ${gatewayIntegration.baseUrl}/chat/completions \\\n  -H "Authorization: Bearer ${gatewayIntegration.apiKeyPlaceholder}" \\\n  -H "Content-Type: application/json" \\\n  -d '{"model":"${model}","messages":[{"role":"user","content":"Halo Orvix!"}]}'`;
export const gatewayExamples = {
  curl: chatCurl(gatewayIntegration.model),
  javascript: `import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.ORVIX_API_KEY,
  baseURL: "${gatewayIntegration.baseUrl}",
});

const response = await client.chat.completions.create({
  model: "${gatewayIntegration.model}",
  messages: [{ role: "user", content: "Halo Orvix!" }],
});
console.log(response.choices[0].message.content);`,
};
export const codingPlugins = ["OpenCode", "Pi", "omp"];
// Public npm packages; the same commands platform.orvix.id/coding shows
// (platform src/lib/coding-harnesses.ts), verified 15 Oct 2026.
export const codingPluginCommands = [
  { name: "OpenCode", command: "opencode plugin add @orvix-id/opencode" },
  { name: "Pi", command: "pi install npm:@orvix-id/pi" },
  { name: "omp", command: "omp plugin install @orvix-id/omp" },
];
export const codingEndpoint = "https://api.orvix.id/coding/v1";
export const codingKeyEnv = 'export ORVIX_CODING_API_KEY="orv-sk_live_..."';
export const codingIntro = "Coding agent adalah asisten AI yang membantu Anda mengerjakan kode melalui alat pengembangan. Coding Plan digunakan lewat plugin pada endpoint coding khusus.";
export const codingSetup = { description: "Buka halaman Coding di platform dan ikuti panduan plugin untuk alat yang Anda gunakan.", url: codingPlan.platformUrl };
export const domainTlds = [".id", ".my.id", ".biz.id", ".web.id", ".com", ".net", ".org", ".co", ".xyz", ".site", ".click", ".biz"];
export const domainContent = { tlds: domainTlds, totalTlds: domainTldCount, platformUrl: `${platformUrl}/domains`, description: "Daftarkan domain menggunakan saldo Orvix dan kelola melalui akun yang sama.", priceNote: "Harga domain mengikuti registrar. Periksa harga terbaru di platform." };
export const billing = { status: "live" as const, currency: "IDR", paymentMethod: "QRIS", platformUrl: `${platformUrl}/balance`, title: "Saldo rupiah per organisasi", description: "Isi saldo melalui QRIS. Kelola organisasi, proyek, dan anggota di platform Orvix.", features: ["Saldo per organisasi", "Top-up QRIS", "Organisasi, proyek, dan anggota"] };
export const community = { name: communityCampaignName, description: "Orvix mensponsori token untuk para builder dalam kampanye komunitas ini." };
export const roadmapIntro = "Segera hadir. Produk berikut masih dalam roadmap dan belum tersedia untuk digunakan.";

/** Payment facts read at openrouter.ai/docs/faq and openrouter.ai/pricing. */
export const openRouterFacts = {
  faqUrl: "https://openrouter.ai/docs/faq",
  pricingUrl: "https://openrouter.ai/pricing",
  cardFeePercent: 5.5,
  cardFeeMinUsd: 0.8,
};
const smallestTokenPlan = tokenPlans[0];
const smallestTokenOffer = `${formatIdr(smallestTokenPlan.priceIdr)} untuk ${formatTokens(smallestTokenPlan.tokens!)} dengan masa berlaku ${formatValidity(smallestTokenPlan.validityDays)}`;
export const gatewayPlans = [
  { name: "Token Plan", path: "/token-plan", price: `Mulai ${formatIdr(startingPriceIdr)}`, quota: "Bayar sekali per paket. Kuota terpakai sesuai tarif model yang dipilih.", fit: "Aplikasi dan percobaan yang memakai API umum, dengan jumlah pemakaian yang berubah-ubah." },
  { name: "AI Plan", path: "/ai-plan", price: pricingCopy.aiPlanPrice, quota: `Hingga ${formatTokens(aiPlan.fairUse.dailyTokens)} terhitung per hari dengan batas pemakaian wajar.`, fit: "Pemakaian harian untuk asisten pribadi, coding ringan, dan proyek kecil." },
  { name: codingPlan.name, path: "/coding", price: pricingCopy.codingPlanPrice, quota: `${formatTokens(codingPlan.tokens)} lewat endpoint khusus coding.`, fit: `Coding agent seperti ${codingPlugins.join(", ")}.` },
];

export const gatewayFaqs = [
  {
    question: "Bagaimana cara mulai memakai Orvix AI Gateway?",
    answer: "Buat API key di platform Orvix, lalu gunakan base URL yang tercantum di quickstart. Anda bisa menggunakan OpenAI SDK seperti pada contoh JavaScript di halaman ini.",
  },
  {
    question: "Apa bedanya failover dan pemilihan model otomatis?",
    answer: "Failover mencoba rute lain ketika sebuah rute gagal. Pemilihan model otomatis memilih model berdasarkan request, dan nama model yang digunakan tercantum dalam respons.",
  },
  {
    question: "Bisakah saya memakai API key dari penyedia model sendiri?",
    answer: "Bisa. Untuk BYOK, tambahkan API key Anda sendiri di platform, lalu gunakan ID asli model tanpa awalan orvix/. Model managed menggunakan awalan orvix/.",
  },
  {
    question: "Di mana saya bisa mencoba dan melihat model yang tersedia?",
    answer: "Gunakan playground untuk mencoba model. Katalog model di platform menampilkan model dan ID yang tersedia untuk proyek Anda.",
  },
  {
    question: "Apa saja provider AI yang murah?",
    answer: `Murah atau tidaknya bergantung pada model dan panjang jawaban, jadi bandingkan biaya per tugas yang selesai. Lewat satu API key Orvix Anda bisa menguji keluarga model seperti ${aiPlanModelFamilies.join(", ")}. Paket Token Plan terkecil seharga ${smallestTokenOffer}. Saat membandingkan dengan harga resmi penyedia dalam dolar, hitung juga kurs, pajak, dan biaya isi saldo.`,
  },
  {
    question: "Bagaimana cara membayar API AI tanpa kartu kredit?",
    answer: "Isi saldo organisasi di platform Orvix lewat QRIS dari aplikasi bank atau dompet digital, lalu beli Token Plan atau Coding Plan dari saldo itu. AI Plan bisa dibayar langsung dengan QRIS memakai alamat email, tanpa login lebih dulu.",
  },
];
