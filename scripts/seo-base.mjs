// Route metadata for non-wilayah pages.
import apiCatalog from "../src/data/apiCatalog.json" with { type: "json" };
import { loadPosts } from "./blog.mjs";
export const posts = loadPosts().map(({ html: _body, ...post }) => post);
export const SITE = "https://orvix.id";
export const aliases = { "/services": "/layanan", "/about": "/tentang", "/contact": "/kontak" };
export const canonicalPath = (path) => aliases[path.replace(/\/+$/, "") || "/"] ?? (path.replace(/\/+$/, "") || "/");
const page = (title, description, image, keyword) => ({ title, description, image, keyword });
const apiPages = Object.entries({ ...apiCatalog.document, ...apiCatalog.data });
export const metadata = {
  "/ai-plan": page("AI Plan — Langganan AI dengan Kuota Harian | Orvix", "Mencari langganan AI murah atau paket AI bulanan? Cek kuota harian untuk agent pribadi, OpenCode, dan Orvix One. Bayar dengan QRIS tanpa login.", "/og/banner_ai-gateway.webp", "langganan ai murah, paket ai bulanan"),
  "/token-plan": page("Paket Token AI — Beli Token dalam Rupiah | Orvix", "Bayar sekali untuk model pilihan Anda. Bandingkan kuota dan masa berlaku Ember, Flame, Blaze, dan Inferno, lalu beli Token Plan di platform.", "/og/banner_harga.webp", "paket token ai, beli token ai rupiah"),
  "/": page("Orvix Cloud Platform — AI API Indonesia", "Orvix Cloud Platform untuk developer Indonesia: AI Gateway, paket AI dan coding, API data Indonesia, serta domain dengan billing rupiah.", "/og.jpg", "cloud platform indonesia"),
  "/harga": page("Harga Token AI dan Paket Coding dalam Rupiah | Orvix", "Bandingkan harga token AI, pilihan kuota, dan masa berlaku paket Orvix. Lihat juga AI Plan dan Coding Plan. Isi saldo rupiah lewat QRIS.", "/og/banner_harga.webp", "harga token ai"),
  "/ai-gateway": page("AI Gateway Indonesia, Kompatibel OpenAI | Orvix", "Gunakan satu API key untuk berbagai model AI dengan format kompatibel OpenAI. Coba di playground, pantau pemakaian tiap proyek, dan bayar dalam rupiah.", "/og/banner_ai-gateway.webp", "ai gateway indonesia"),
  "/coding": page("Coding Plan untuk Developer Indonesia | Orvix", "Paket token coding untuk OpenCode, Pi, dan omp melalui plugin serta endpoint khusus. Lihat kuota, masa berlaku, dan panduan setup di platform.", "/og/banner_coding.webp", "coding ai indonesia"),
  "/api-store": page("API Store — Ekstraksi Dokumen dan Data Indonesia | Orvix", "Bandingkan API OCR KTP, OCR NPWP, dan CV Parser. Temukan juga API data Indonesia gratis, contoh integrasi, batas pemakaian, dan harga ekstraksi.", "/og/banner_api-store.webp", "api data indonesia"),
  "/api-store/privasi": page("Privasi Data API Store | Orvix", "Isi KTP, NPWP, dan CV yang dikirim ke API Store tidak disimpan. Pahami peran Orvix dan pelanggan, data yang dicatat, dan hak pemilik data di UU PDP.", "/og/banner_api-store.webp", "privasi data api store"),
  ...Object.fromEntries(apiPages.map(([id, api]) => [`/api-store/${id}`, page(`${api.title} | Orvix`, api.description, `/og/banner_api-${id}.webp`, api.keyword)])),
  "/domain": page("Daftar Domain .id & Domain Indonesia | Orvix", "Daftarkan domain .id dan ekstensi lainnya dengan saldo Orvix. Kelola dalam akun yang sama; cek ketersediaan serta harga terbaru di platform.", "/og/banner_domain.webp", "daftar domain .id"),
  "/layanan": page("Jasa Kelola Cloud & Server Indonesia | Orvix", "Diskusikan managed cloud, migrasi server, DevOps, backup, dan private cloud untuk bisnis. Ruang lingkup layanan enterprise disepakati per proyek.", "/og/banner_services.webp", "managed cloud indonesia"),
  "/tentang": page("Tentang Orvix | Cloud dan API AI untuk Developer Indonesia", "Kenali Orvix dan pilih layanan untuk proyek Anda. Akses model AI, API data Indonesia, dan domain dalam satu akun dengan pembayaran rupiah lewat QRIS.", "/og/banner_about.webp", "orvix cloud platform indonesia"),
  "/kontak": page("Kontak Orvix — Platform & Konsultasi Enterprise", "Hubungi Orvix untuk pertanyaan produk, billing rupiah, atau kebutuhan enterprise. Diskusikan aplikasi dan ruang lingkup proyek melalui WhatsApp atau email.", "/og/banner_contact.webp", "kontak orvix"),
  "/services/managed-cloud": page("Jasa Kelola Server & Managed Cloud | Orvix", "Diskusikan pengelolaan server dan cloud perusahaan, dari konfigurasi hingga operasional. Ruang lingkup dan dukungan disepakati sesuai kebutuhan proyek.", "/og/banner_service-managed-cloud.webp", "jasa kelola server perusahaan"),
  "/services/cloud-migration": page("Jasa Migrasi Server ke Cloud | Orvix", "Rencanakan migrasi server ke cloud dengan assessment, pemindahan workload, dan validasi. Tahapan serta target migrasi dibahas sesuai kebutuhan bisnis.", "/og/banner_service-cloud-migration.webp", "jasa migrasi server ke cloud"),
  "/services/managed-hosting": page("Managed Hosting untuk Website Bisnis | Orvix", "Diskusikan hosting terkelola untuk website bisnis, panel, email, DNS, dan SSL. Konfigurasi serta dukungan mengikuti ruang lingkup proyek yang disepakati.", "/og/banner_service-managed-hosting.webp", "managed hosting bisnis"),
  "/services/devops-cicd": page("Jasa Setup DevOps & CI/CD Perusahaan | Orvix", "Diskusikan pipeline CI/CD, container, dan alur deployment aplikasi perusahaan. Implementasi serta dokumentasi mengikuti kebutuhan dan lingkup proyek.", "/og/banner_service-devops-cicd.webp", "setup ci/cd perusahaan"),
  "/services/backup-disaster-recovery": page("Backup & Disaster Recovery Bisnis | Orvix", "Rencanakan backup dan disaster recovery untuk data bisnis. Diskusikan retensi, prosedur restore, dan target pemulihan sesuai kebutuhan proyek.", "/og/banner_service-backup-disaster-recovery.webp", "backup dan disaster recovery bisnis"),
  "/services/monitoring-security": page("Jasa Monitoring & Security Server | Orvix", "Diskusikan monitoring, alert, akses administratif, dan baseline keamanan server. Cakupan pemantauan serta dukungan disepakati sesuai kebutuhan bisnis.", "/og/banner_service-monitoring-security.webp", "jasa monitoring dan security server"),
  "/services/private-hybrid-cloud": page("Private & Hybrid Cloud Indonesia | Orvix", "Diskusikan arsitektur private dan hybrid cloud untuk server internal serta workload bisnis. Desain dan implementasi mengikuti ruang lingkup proyek.", "/og/banner_service-private-hybrid-cloud.webp", "private cloud indonesia"),
  "/services/ai-saas-infrastructure": page("Infrastruktur Aplikasi AI & SaaS | Orvix", "Diskusikan fondasi infrastruktur untuk aplikasi AI dan SaaS, dari deployment hingga operasional. Arsitektur dan dukungan mengikuti kebutuhan proyek.", "/og/banner_service-ai-saas-infrastructure.webp", "infrastruktur aplikasi ai dan saas"),
  "/blog": page("Blog Orvix — AI API, Cloud & Developer Indonesia", "Artikel dan panduan seputar AI gateway, API kompatibel OpenAI, cloud, dan pengembangan aplikasi untuk developer serta bisnis di Indonesia.", "/og/banner_blog.webp", "blog ai developer indonesia"),
  ...Object.fromEntries(posts.map((post) => [`/blog/${post.slug}`, page(`${post.title} | Orvix`, post.description, `/og/banner_blog-${post.slug}.webp`, post.keyword)])),
  "/404": page("Halaman Tidak Ditemukan | Orvix", "Halaman yang Anda cari tidak ditemukan. Kembali ke beranda Orvix Cloud Platform untuk melihat produk, harga, dan layanan enterprise.", "/og.jpg", ""),
};
export const getPost = (path) => posts.find((post) => `/blog/${post.slug}` === path);
export function getMetadata(path) {
  return metadata[canonicalPath(path)] ?? metadata["/404"];
}
