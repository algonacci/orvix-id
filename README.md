# Orvix.id company profile

Situs profil **Orvix Cloud Platform** untuk developer Indonesia, dengan jalur layanan enterprise yang terpisah untuk pemilik bisnis. Produk yang sudah tersedia memimpin konten: AI Gateway, Token Plan, AI Plan, Coding Plan, Image Credits, API Store, Domain, dan Orvix One. Produk roadmap diberi status **Segera**.

## Pengembangan

Stack: Astro 7 (output statis), TypeScript, Tailwind CSS 4, dan React hanya untuk island checkout `/ai-plan`. Node 24 dan Bun; `bun.lock` adalah satu-satunya lockfile.

```sh
bun install --frozen-lockfile
bun run dev
```

| Perintah | Kegunaan |
| --- | --- |
| `bun run dev` | Server pengembangan Astro di port 8080 |
| `bun run build` | `astro build` ke `dist/`, lalu validasi HTML, schema, sitemap, dan manifest fingerprint |
| `bun run deploy` | Build produksi lalu deploy ke Cloudflare |
| `bun run preview` | Tinjau hasil build lokal |
| `bun run check` | `astro check` (tipe `.astro`, `.ts`, `.tsx`) |
| `bun run lint` | ESLint |
| `bun run test` | Unit test Vitest; jalankan `bun run build` dulu karena test SEO membaca `dist/` |
| `bun run test:checkout` | Playwright dengan gateway dan Meta mock |
| `bun run wilayah:snapshot`, `bun run wilayah:redirects` | Snapshot data wilayah dan daftar redirect slug |

Build tidak membutuhkan Chrome. `test:checkout` memakai Chromium; di Linux tanpa Chrome lokal, setel `PRERENDER_CHROME_PATH`. Astro 7 bisa memindahkan `astro dev` ke background saat dijalankan agen; konfigurasi Playwright memakai `--ignore-lock` agar server tetap di foreground.

## Konten dan kontrak data

- **`src/data/pricing.ts`**: sumber angka komersial — harga rupiah, kuota, varian token, masa berlaku, fair use, jumlah model/TLD, nama keluarga model, tanggal verifikasi, dan helper format. Semua angka penawaran yang terlihat di UI harus dibaca dari sini atau diturunkan dari datanya.
- **`src/data/products.ts`**: katalog produk typed, status `live | segera`, tautan platform, model-feature copy, plugin coding, katalog API, contoh TLD, billing, serta roadmap. Produk live wajib memiliki URL platform.
- **`src/data/siteContent.tsx`**: metadata, navigasi, hero, FAQ, kontak, teaser Orvix One, dan konten enterprise. Mengekspor ulang pricing dan products untuk kompatibilitas impor lama.
- **`src/data/siteContent.test.ts`**: invariant produk dan harga yang harus tetap lolos saat konten diperbarui.
- **`src/pages/`** (route Astro), **`src/layouts/`**, **`src/views/`** dan **`src/components/`** (TSX yang dirender di server): presentasi data. Jangan menduplikasi harga, jumlah model, atau daftar produk di komponen.
- **`src/lib/seo.ts`**, **`src/components/SEOHead.astro`**, **`SEO.md`**: satu sumber head, OG, Twitter, dan JSON-LD, serta strategi pemisahan intent developer/enterprise.
- **`src/content/blog/*.md`**: artikel blog (Content Collection, diparse oleh `scripts/blog.mjs`).
- **`scripts/routes.mjs`**: inventory route untuk sitemap (`src/pages/sitemap.xml.ts`) dan validator. Sinkronkan saat menambah halaman di `src/pages/`.

### Memperbarui harga: satu file

Edit **`src/data/pricing.ts`** setelah memverifikasi harga terbaru. Harga menggunakan integer rupiah; kuota token menggunakan jumlah token utuh. `tokenPlans[].variants` memuat pilihan berjangka dan tanpa kedaluwarsa pada harga paket yang sama. `validityDays: null` berarti **tanpa kedaluwarsa**; Ember tidak memiliki varian tersebut. Field kuota/masa berlaku tingkat paket merepresentasikan varian berjangka.

Perbarui `lastVerified` dan angka terkait; `pricingCopy`, teks produk, dan FAQ akan mengikuti data. Gunakan `formatIdr`, `formatTokens`, `formatNumber`, dan `formatValidity` saat merender angka.

**Makna “mulai dari”:** `startingPriceIdr` adalah minimum dari **Token Plan**, bukan dari semua pembelian. Pasangkan dengan `startingPriceScope` atau gunakan `pricingCopy.startingPrice`. `lowestPaidProductPriceIdr` adalah minimum dari semua paket berbayar, termasuk Image Credits. API Store memakai tarif per ekstraksi yang berhasil di `apiStorePricing`, terpisah dari harga paket. Katalog `apiCatalog.json` dipakai bersama oleh `products.ts`, metadata, dan halaman statis. Harga domain tidak dicetak karena mengikuti registrar.

Jalankan test, lint, dan build statis setelah memperbarui data. Verifikasi juga tampilan desktop/mobile jika perubahan memengaruhi layout.

### Aturan kebenaran konten

Gunakan fakta produksi yang diverifikasi, bukan visi roadmap sebagai klaim fitur aktif. Jangan menambahkan jaminan uptime, lokasi pemrosesan data, pelanggan, sertifikasi, atau jadwal peluncuran tanpa bukti. Sebut keluarga model; jangan sebut sumber pasokan model. Orvix One sudah live; AI Plan dapat digunakan pada model dalam lineup. Untuk AI Plan, plugin resmi hanya OpenCode; OpenClaw/Hermes memakai API kompatibel OpenAI, Pi/omp memakai provider custom melalui API yang sama. Jangan menyebut jumlah model, unlimited, atau jaminan kecukupan kuota pada landing AI Plan.

## AI Plan checkout

Halaman publik `/ai-plan`: [kontrak, env, mock browser, dan checklist rilis](docs/ai-plan-checkout.md). Jalankan `bun run build` sebelum test karena test SEO memeriksa fingerprint source.

Layanan enterprise adalah penawaran dengan ruang lingkup proyek yang disepakati, bukan fitur self-serve platform. Pertahankan pemisahan intent tersebut saat memperbarui halaman dan SEO.

## Cookie atribusi lintas subdomain

`src/scripts/attribution.ts` (dimuat setiap halaman lewat `BaseLayout.astro`) menangkap atribusi saat halaman dimuat.
Helper `src/lib/attributionCookie.ts` menulis JSON URL-encoded `orvix_attr` dengan
`Domain=.orvix.id; Path=/; Max-Age=2419200` (28 hari), `SameSite=Lax`, dan `Secure`.
Cookie ini hanya dapat ditulis browser pada domain yang sesuai melalui HTTPS.

- Hanya `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, dan `fbclid` yang diterima dari query; field lain, query lengkap, dan fragment tidak disimpan.
- Payload memuat `v:1`, parameter valid, `landing_path`, dan `ts` (milidetik). `fbc_ts` merekam waktu pertama `fbclid` terlihat; klik yang sama mempertahankan timestamp cookie sebelumnya, klik baru memakai waktu baru.
- Nilai harus printable ASCII sepanjang 1–200 karakter; nilai dengan alamat email diabaikan. Path tidak valid membatalkan penulisan. Jangan memasukkan PII ke label kampanye atau path.
- Seluruh cookie setelah encoding, termasuk nama dan atribut, harus kurang dari 1.024 byte; payload terlalu besar diabaikan.
- Last non-direct touch: hanya URL dengan parameter atribusi valid yang menulis ulang cookie. Kunjungan langsung atau parameter seluruhnya tidak valid mempertahankan cookie sebelumnya. Kegagalan akses cookie tidak mengganggu halaman.
- Checkout `/ai-plan` memakai cookie ini hanya bila URL tidak membawa parameter kampanye, dengan `fbc` dari waktu klik aslinya. Test cookie mencakup parsing, validasi, ukuran, timestamp klik, pemuatan halaman, dan storage yang diblokir (`bun run test`).

## Deployment

Situs disajikan Cloudflare Workers Static Assets lewat Worker `orvix-id`. **Merge ke `main` tidak otomatis live**: jalankan `bun run deploy` dari `main` di workstation yang sudah `bunx wrangler login`.

```sh
bun run deploy    # build dengan .env.cloudflare, validasi, lalu wrangler deploy
```

- `.env.cloudflare` berisi `VITE_GATEWAY_URL` dan `VITE_META_PIXEL_ID`. Keduanya publik karena tertanam di bundle. Build produksi gagal kalau salah satunya kosong.
- `wrangler.jsonc`: URL tanpa garis miring di akhir (`/harga/` diarahkan ke `/harga`) dan `404.html` untuk URL tak dikenal. Domain asli `orvix.id` ada di `routes`.
- `public/_headers`: HSTS, CSP, aturan cache, dan `noindex` untuk alamat `workers.dev`. CSP memblokir: host luar baru untuk gambar, script, atau API harus ditambahkan di sana. Build gagal kalau gateway checkout atau gambar di halaman belum diizinkan. `www.facebook.com` harus tetap ada di `frame-src` dan `form-action`: kalau alamat iklannya panjang, Meta Pixel mengirim data lewat form ke iframe. `public/_redirects` dibuat oleh `bun run wilayah:redirects`.
- `www` ke apex dan HTTP ke HTTPS diatur di Redirect Rules zona `orvix.id`, bukan di repo.
- Response Header Transform Rule `_astro gagal jangan di-cache` di zona yang sama mengirim `no-store` untuk respons 4xx/5xx di `/_astro/`. Tanpa rule ini, JS checkout yang sempat 404 sesaat setelah deploy tersimpan setahun di browser. Jangan dihapus selama `_headers` memberi `immutable` untuk `/_astro/*`.
- Rollback rilis: `bunx wrangler@4 rollback`. Project Vercel sudah dihapus 23 Des 2026.
- Tidak ada skrip Worker, cron, D1, KV, atau R2: request aset statis gratis dan tidak dihitung ke batas 100.000 request per hari. Batas paket gratis 20.000 file per versi dan 25 MiB per file; build sekarang sekitar 650 file dan 19 MB.
