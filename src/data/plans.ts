import {
  aiPlan, aiPlanModelFamilies, codingPlan, formatIdr, formatNumber, formatTokens,
  formatValidity, pricingCopy, startingPriceIdr, tokenPlans,
} from "./pricing";
import type { FaqItem } from "./siteContent";

const daily = formatTokens(aiPlan.fairUse.dailyTokens);
const validity = formatValidity(aiPlan.validityDays);
const openCode = "Gunakan plugin resmi Orvix untuk OpenCode. Pilih provider orvix dan gunakan API key AI Plan pada endpoint /v1.";
const variantChoice = "Pada harga yang sama, varian berjangka memberi lebih banyak token dengan batas waktu. Varian tanpa kedaluwarsa memberi lebih sedikit token yang bisa Anda pakai kapan saja.";
const termOnly = tokenPlans.filter((plan) => plan.variants.every((variant) => variant.validityDays !== null));
const tokenStart = formatIdr(startingPriceIdr);

export const planChoice = "Pilih AI Plan jika Anda memakai AI setiap hari. Pilih Token Plan jika pekerjaan datang sesekali atau Anda ingin membeli kuota untuk satu proyek.";
export const combinedPlans = "Jika kuota harian AI Plan habis, permintaan berikutnya memakai Token Plan yang aktif. Saldo kredit Anda tidak akan terpotong.";
export const aiIntro = {
  summary: "Gunakan Orvix One atau API untuk asisten pribadi, coding ringan, dan proyek kecil.",
  daily: `Hingga ${daily} terhitung per hari. Kuota reset pukul ${aiPlan.resetTime}.`,
  models: `Pilih keluarga model seperti ${aiPlanModelFamilies.join(", ")}. ${aiPlan.lineupNote}`,
};

export const aiUseCases = [
  { title: "Agent pribadi", copy: "Minta agent merangkum catatan rapat dan menyusun daftar tugas untuk besok." },
  { title: "Coding ringan", copy: "Pakai OpenCode untuk memahami fungsi, mencari penyebab error, atau menulis tes." },
  { title: "Asisten di Orvix One", copy: "Buka Orvix One di browser untuk meninjau draf email atau menyederhanakan tulisan." },
  { title: "API proyek kecil", copy: "Hubungkan aplikasi ke API untuk mengelompokkan masukan pengguna berdasarkan topik." },
];

export const fairUseLimits = [
  { value: `Hingga ${daily}`, label: "terhitung per hari" },
  { value: `${formatNumber(aiPlan.fairUse.requestsPerMinute)} request`, label: "per menit" },
  { value: `${formatNumber(aiPlan.fairUse.concurrentRequests)} request`, label: "bersamaan" },
  { value: `${formatNumber(aiPlan.fairUse.cachedTokenPercent)}%`, label: "bobot token cache" },
];

export const aiSteps = [
  { title: "Bayar dengan QRIS", copy: "Masukkan dan konfirmasi email Anda di halaman ini. Pindai QRIS dengan aplikasi bank atau dompet digital tanpa perlu login ke Orvix. Dari HP yang sama, simpan QR lalu pilih dari galeri di aplikasi pembayaran." },
  { title: "Buka link masuk", copy: "Setelah AI Plan aktif, buka link yang dikirim ke email Anda. Periksa folder spam jika email belum terlihat." },
  { title: "Pilih cara memakai AI", copy: "Buka Orvix One atau gunakan API key AI Plan lewat API yang kompatibel dengan OpenAI. " + aiIntro.models },
];

export const planComparison = [
  {
    name: "AI Plan", price: pricingCopy.aiPlanPrice, path: "#checkout", action: "Aktifkan lewat QRIS",
    usage: `Kuota harian dengan fair use hingga ${daily} terhitung. Reset pukul ${aiPlan.resetTime}.`,
    audience: "Untuk asisten harian dan agent pribadi.",
  },
  {
    name: "Token Plan", price: `Mulai ${tokenStart}`, path: "/token-plan", action: "Lihat Token Plan",
    usage: "Bayar sekali per paket. Pemakaian kuota mengikuti tarif model. Pilih varian berjangka atau tanpa kedaluwarsa.",
    audience: "Untuk percobaan dan proyek berkala.",
  },
  {
    name: codingPlan.name, price: pricingCopy.codingPlanPrice, path: "/coding", action: "Lihat Coding Plan",
    usage: `Beli paket ${formatTokens(codingPlan.tokens)} untuk endpoint coding khusus.`,
    audience: "Untuk alur kerja yang berfokus pada coding agent.",
  },
];

export const aiPlanFaqs: FaqItem[] = [
  { question: "Apa yang terjadi jika kuota harian habis?", answer: `${combinedPlans} Kuota AI Plan reset pukul ${aiPlan.resetTime} selama paket aktif.` },
  { question: "Apa bedanya AI Plan dan Token Plan?", answer: planChoice },
  { question: "Bisakah saya memakai AI Plan di OpenCode?", answer: openCode },
  { question: "Bagaimana dengan OpenClaw, Hermes, Pi, dan omp?", answer: "OpenClaw dan Hermes memakai API yang kompatibel dengan OpenAI. Untuk Pi dan omp, gunakan provider custom melalui API yang sama. Plugin resmi AI Plan hanya tersedia untuk OpenCode." },
  { question: "Bagaimana cara memperpanjang AI Plan?", answer: `Beli lagi dengan email akun yang sama untuk menambah masa aktif selama ${validity}.` },
  { question: "Bagaimana jika link masuk belum sampai?", answer: "Setelah aktivasi, periksa kotak masuk dan folder spam. Anda juga bisa meminta pengiriman ulang link masuk dari halaman ini." },
  { question: "Bagaimana jika saya salah mengetik email?", answer: "Periksa kedua kolom email sebelum membayar. Jika sudah membayar, hubungi tim Orvix melalui WhatsApp dan jangan membayar ulang." },
];

export const tokenIntro = {
  title: `Paket token AI mulai ${tokenStart}`,
  summary: "Bayar sekali dalam rupiah. Pakai token untuk model mana saja dalam lineup Orvix.",
  variants: variantChoice,
  billing: "Token adalah satuan teks yang diproses model AI. " + pricingCopy.tokenRate,
  validity: "Masa berlaku menentukan sampai kapan Anda bisa menggunakan kuota. Untuk paket berjangka, gunakan token sebelum masa aktifnya berakhir.",
  purchase: "Masuk ke platform Orvix, pilih nama paket dan variannya, lalu bayar dari saldo organisasi. Isi saldo terlebih dahulu jika diperlukan.",
};

export const tokenPlanFaqs: FaqItem[] = [
  { question: "Apakah semua paket punya pilihan tanpa kedaluwarsa?", answer: `${termOnly.map((plan) => plan.name).join(", ")} hanya tersedia dalam varian berjangka. ${variantChoice}` },
  { question: "Apakah kedua kuota varian bisa digabung?", answer: "Saat membeli satu paket, Anda menerima kuota dari varian yang dipilih saja." },
  { question: "Berapa banyak permintaan yang bisa saya kirim?", answer: pricingCopy.tokenRate },
  { question: "Bisakah saya memakai Token Plan bersama AI Plan?", answer: `Bisa. ${combinedPlans}` },
  { question: "Di mana saya bisa membeli Token Plan?", answer: tokenIntro.purchase },
];

export const uncensoredPlanFaqs: FaqItem[] = [
  { question: "Apakah model uncensored menjawab semua permintaan?", answer: "Tidak. Model ini lebih jarang menolak, tetapi penyedia model tetap bisa menyaring atau menolak sebagian request. Aturan pemakaian Orvix juga tetap berlaku." },
  { question: "Apa yang terjadi jika kuota habis?", answer: "Request berikutnya dibayar dari Token Plan yang aktif, lalu dari Orvix Credits. Anda juga bisa membeli Uncensored Plan lagi kapan saja." },
  { question: "Saya sudah punya Token Plan. Kuota mana yang dipakai dulu?", answer: "Untuk tiga model uncensored, kuota Uncensored Plan dipakai lebih dulu. Request ke model lain tidak mengurangi kuota ini." },
  { question: "Apakah sisa kuota masih bisa dipakai setelah masa berlaku berakhir?", answer: "Tidak. Sisa kuota hangus saat masa paketnya berakhir. Jika Anda membeli dua paket, kuota yang lebih dulu berakhir dipakai duluan." },
  { question: "Bagaimana cara membayarnya?", answer: "Isi saldo organisasi lewat QRIS di platform Orvix, lalu beli paketnya dari saldo itu. Anda perlu membaca dan menyetujui aturan pemakaian sebelum membeli." },
  { question: "Ke mana request saya dikirim?", answer: "Request diteruskan ke penyedia model pihak ketiga untuk diproses. Jangan kirim data pribadi orang lain tanpa izin mereka." },
];
