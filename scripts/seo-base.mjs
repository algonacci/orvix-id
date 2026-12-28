// Route metadata for non-wilayah pages.
import apiCatalog from "../src/data/apiCatalog.json" with { type: "json" };
import apiCatalogEn from "../src/data/apiCatalog.en.json" with { type: "json" };
import { loadPosts } from "./blog.mjs";
export const posts = loadPosts().map(({ html: _body, ...post }) => post);
export const SITE = "https://orvix.id";
export const aliases = { "/services": "/layanan", "/about": "/tentang", "/contact": "/kontak" };
export const canonicalPath = (path) => aliases[path.replace(/\/+$/, "") || "/"] ?? (path.replace(/\/+$/, "") || "/");
const page = (title, description, image, keyword) => ({ title, description, image, keyword });
const apiPages = Object.entries({ ...apiCatalog.document, ...apiCatalog.data });
const apiPagesEn = Object.entries({ ...apiCatalogEn.document, ...apiCatalogEn.data });
// [[name]] marks an Indonesian name that pages render with lang="id"; meta tags carry plain text.
export const plainText = (text) => text.replace(/\[\[([^\]]+)\]\]/g, "$1");
const servicesEn = {
  "managed-cloud": page("Managed Cloud and Server Management | Orvix", "Talk to us about running your company servers and cloud, from configuration to daily operations. Scope and support are agreed to fit each project.", "/og/banner_service-managed-cloud_en.webp", "managed server services"),
  "cloud-migration": page("Server to Cloud Migration Services | Orvix", "Plan a server move to the cloud with an assessment, workload migration, and validation. Stages and migration targets are set around your business needs.", "/og/banner_service-cloud-migration_en.webp", "server to cloud migration"),
  "managed-hosting": page("Managed Hosting for Business Websites | Orvix", "Talk to us about managed hosting for business websites, panels, email, DNS, and SSL. Configuration and support follow the project scope you agree on.", "/og/banner_service-managed-hosting_en.webp", "managed hosting for business"),
  "devops-cicd": page("DevOps and CI/CD Setup for Companies | Orvix", "Talk to us about CI/CD pipelines, containers, and the deployment flow of company apps. Implementation and documentation follow your needs and scope.", "/og/banner_service-devops-cicd_en.webp", "ci/cd setup for companies"),
  "backup-disaster-recovery": page("Business Backup and Disaster Recovery | Orvix", "Plan backup and disaster recovery for business data. Discuss retention, restore procedures, and recovery targets that fit the needs of your project.", "/og/banner_service-backup-disaster-recovery_en.webp", "business backup and disaster recovery"),
  "monitoring-security": page("Server Monitoring and Security Services | Orvix", "Talk to us about monitoring, alerts, administrative access, and a server security baseline. Monitoring coverage and support are agreed per business need.", "/og/banner_service-monitoring-security_en.webp", "server monitoring and security"),
  "private-hybrid-cloud": page("Private and Hybrid Cloud in Indonesia | Orvix", "Talk to us about private and hybrid cloud architecture for internal servers and business workloads. Design and implementation follow the project scope.", "/og/banner_service-private-hybrid-cloud_en.webp", "private cloud indonesia"),
  "ai-saas-infrastructure": page("Infrastructure for AI and SaaS Applications | Orvix", "Talk to us about the infrastructure behind AI and SaaS applications, from deployment to operations. Architecture and support follow your project needs.", "/og/banner_service-ai-saas-infrastructure_en.webp", "ai and saas infrastructure"),
};
// Indonesian address → English address. Pages missing here exist in Indonesian only.
export const englishPaths = {
  "/": "/en", "/ai-gateway": "/en/ai-gateway", "/coding": "/en/coding", "/token-plan": "/en/token-plan", "/harga": "/en/pricing", "/domain": "/en/domain",
  "/tentang": "/en/about", "/kontak": "/en/contact", "/layanan": "/en/services",
  ...Object.fromEntries(Object.keys(servicesEn).map((slug) => [`/services/${slug}`, `/en/services/${slug}`])),
  "/api-store": "/en/api-store", "/api-store/privasi": "/en/api-store/privacy", "/uncensored-plan": "/en/uncensored-plan", "/uncensored-plan/ketentuan": "/en/uncensored-plan/terms",
  "/blog/alternatif-openrouter": "/en/openrouter-alternative",
  ...Object.fromEntries(apiPagesEn.map(([id]) => [`/api-store/${id}`, `/en/api-store/${id}`])),
};
export const indonesianPaths = Object.fromEntries(Object.entries(englishPaths).map(([id, en]) => [en, id]));
export const isEnglishPath = (path) => path === "/en" || path.startsWith("/en/");
export const metadata = {
  "/ai-plan": page("AI Plan — Langganan AI dengan Kuota Harian | Orvix", "Mencari langganan AI murah atau paket AI bulanan? Cek kuota harian untuk agent pribadi, OpenCode, dan Orvix One. Bayar dengan QRIS tanpa login.", "/og/banner_ai-gateway.webp", "langganan ai murah, paket ai bulanan"),
  "/token-plan": page("Paket Token AI — Beli Token dalam Rupiah | Orvix", "Bayar sekali untuk model pilihan Anda. Bandingkan kuota dan masa berlaku Ember, Flame, Blaze, dan Inferno, lalu beli Token Plan di platform.", "/og/banner_harga.webp", "paket token ai, beli token ai rupiah"),
  "/": page("Orvix Cloud Platform — AI API Indonesia", "Orvix Cloud Platform untuk developer Indonesia: AI Gateway, paket AI dan coding, API data Indonesia, serta domain dengan billing rupiah.", "/og.jpg", "cloud platform indonesia"),
  "/harga": page("Harga Token AI dan Paket Coding dalam Rupiah | Orvix", "Bandingkan harga token AI, pilihan kuota, dan masa berlaku paket Orvix. Lihat juga AI Plan dan Coding Plan. Isi saldo rupiah lewat QRIS.", "/og/banner_harga.webp", "harga token ai"),
  "/ai-gateway": page("AI Gateway Indonesia, Kompatibel OpenAI | Orvix", "Satu API key untuk berbagai model AI dengan format kompatibel OpenAI. Bandingkan paket prabayar dalam rupiah dan bayar lewat QRIS tanpa kartu kredit.", "/og/banner_ai-gateway.webp", "ai gateway indonesia"),
  "/coding": page("Coding Plan untuk Developer Indonesia | Orvix", "Paket token coding untuk OpenCode, Pi, dan omp melalui plugin serta endpoint khusus. Lihat kuota, masa berlaku, dan panduan setup di platform.", "/og/banner_coding.webp", "coding ai indonesia"),
  "/api-store": page("API Store — Ekstraksi Dokumen dan Data Indonesia | Orvix", "Bandingkan API OCR KTP, OCR NPWP, dan CV Parser. Temukan juga API data Indonesia gratis, contoh integrasi, batas pemakaian, dan harga ekstraksi.", "/og/banner_api-store.webp", "api data indonesia"),
  "/api-store/privasi": page("Privasi Data API Store | Orvix", "Isi KTP, NPWP, dan CV yang dikirim ke API Store tidak disimpan. Pahami peran Orvix dan pelanggan, data yang dicatat, dan hak pemilik data di UU PDP.", "/og/banner_api-store.webp", "privasi data api store"),
  "/uncensored-plan": page("API AI Uncensored dalam Rupiah: Uncensored Plan | Orvix", "Kuota token untuk DeepSeek, GLM, dan Qwen versi uncensored lewat API kompatibel OpenAI. Mulai 10 juta token, bayar sekali dalam rupiah. Khusus 18+.", "/og/banner_uncensored-plan.webp", "api ai uncensored, uncensored plan"),
  "/uncensored-plan/ketentuan": page("Ketentuan Uncensored Plan | Orvix", "Ketentuan pembelian dan pemakaian Uncensored Plan Orvix: syarat usia, isi kuota, aturan pemakaian, penangguhan akun, dan pengembalian dana.", "/og/banner_harga.webp", "ketentuan uncensored plan"),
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
  "/en": page("Orvix Cloud Platform | AI API Gateway for Developers", "Orvix Cloud Platform for developers in Indonesia: AI Gateway, AI and coding plans, Indonesian data APIs, and domains, all billed in rupiah.", "/og-en.jpg", "cloud platform indonesia"),
  "/en/token-plan": page("AI Token Plans Priced in Rupiah | Orvix", "Pay once for the models you choose. Compare quota and validity for Ember, Flame, Blaze, and Inferno, then buy a Token Plan on the platform.", "/og/banner_harga_en.webp", "ai token plan, buy ai tokens in rupiah"),
  "/en/pricing": page("AI Token and Coding Plan Pricing in Rupiah | Orvix", "Compare AI token prices, quota options, and validity for Orvix plans. See AI Plan and Coding Plan too. Top up your rupiah balance with QRIS.", "/og/banner_harga_en.webp", "ai token pricing"),
  "/en/ai-gateway": page("OpenAI-Compatible AI Gateway in Indonesia | Orvix", "One API key for many AI models in an OpenAI-compatible format. Compare prepaid plans in rupiah and pay with QRIS, no credit card needed.", "/og/banner_ai-gateway_en.webp", "ai gateway indonesia"),
  "/en/openrouter-alternative": page("OpenRouter Alternative Billed in Rupiah | Orvix", "Compare OpenRouter and Orvix on payment methods, currency, fees, and SDK compatibility, then switch by changing the base URL and the model ID.", "/og/banner_openrouter-alternative_en.webp", "openrouter alternative"),
  "/en/coding": page("Coding Plan for AI Coding Agents | Orvix", "A coding token plan for OpenCode, Pi, and omp through plugins and a dedicated endpoint. See quota, validity, and the setup guide on the platform.", "/og/banner_coding_en.webp", "ai coding plan"),
  "/en/api-store": page("API Store: Document and Indonesian Data APIs | Orvix", "Compare the KTP OCR, NPWP OCR, and CV Parser APIs. Find free Indonesian data APIs too, with integration examples, usage limits, and extraction pricing.", "/og/banner_api-store_en.webp", "indonesian data api"),
  "/en/api-store/privacy": page("API Store Data Privacy | Orvix", "KTP, NPWP, and CV content sent to API Store is not stored. Learn the roles of Orvix and the customer, what is logged, and data subject rights under UU PDP.", "/og/banner_api-store_en.webp", "api store data privacy"),
  "/en/uncensored-plan": page("Uncensored AI API in Rupiah: Uncensored Plan | Orvix", "Token quota for uncensored DeepSeek, GLM, and Qwen models over an OpenAI-compatible API. From 10 million tokens, paid once in rupiah. For ages 18+.", "/og/banner_uncensored-plan_en.webp", "uncensored ai api, uncensored llm api"),
  "/en/uncensored-plan/terms": page("Uncensored Plan Terms | Orvix", "Terms for buying and using the Orvix Uncensored Plan: age requirement, what the quota covers, usage rules, account suspension, and refunds.", "/og/banner_harga_en.webp", "uncensored plan terms"),
  ...Object.fromEntries(apiPagesEn.map(([id, api]) => [`/en/api-store/${id}`, page(`${api.title} | Orvix`, plainText(api.description), `/og/banner_api-${id}_en.webp`, api.keyword)])),
  "/en/domain": page("Register .id and Indonesian Domains | Orvix", "Register .id and other extensions with your Orvix balance. Manage them in the same account; check availability and current prices on the platform.", "/og/banner_domain_en.webp", "register .id domain"),
  "/en/services": page("Managed Cloud and Server Services in Indonesia | Orvix", "Talk to us about managed cloud, server migration, DevOps, backup, and private cloud for your business. Enterprise scope is agreed per project.", "/og/banner_services_en.webp", "managed cloud indonesia"),
  "/en/about": page("About Orvix | Cloud and AI APIs for Developers", "Get to know Orvix and pick the right service for your project. AI models, Indonesian data APIs, and domains in one account, paid in rupiah via QRIS.", "/og/banner_about_en.webp", "orvix cloud platform"),
  "/en/contact": page("Contact Orvix | Platform and Enterprise Inquiries", "Contact Orvix about products, rupiah billing, or enterprise needs. Discuss your application and project scope over WhatsApp or email.", "/og/banner_contact_en.webp", "contact orvix"),
  ...Object.fromEntries(Object.entries(servicesEn).map(([slug, meta]) => [`/en/services/${slug}`, meta])),
  "/404": page("Halaman Tidak Ditemukan | Orvix", "Halaman yang Anda cari tidak ditemukan. Kembali ke beranda Orvix Cloud Platform untuk melihat produk, harga, dan layanan enterprise.", "/og.jpg", ""),
};
export const getPost = (path) => posts.find((post) => `/blog/${post.slug}` === path);
export function getMetadata(path) {
  return metadata[canonicalPath(path)] ?? metadata["/404"];
}
