# Halaman wilayah programatik

Status: **dikonfirmasi owner 19 Des 2026**. Siap dibangun.

## Tujuan

Orang yang mencari nama atau daftar wilayah di Google ("kabupaten di bali",
"kecamatan rembang", "kode pos lebak banten") menemukan halaman wilayah Orvix
yang langsung menjawab: daftar wilayah di bawahnya, kode wilayah Kemendagri, dan
kode pos. Developer di antara mereka menemukan API Regional Indonesia dari halaman
itu. Hasil yang dicari adalah impresi dan otoritas domain dari keyword informasional
bervolume besar dengan persaingan rendah, bukan penjualan langsung.

Dasar keputusan: riset 19 Des 2026 di `riset-panggil-net` (data dataforseo).
apiindonesia.id punya 225 halaman `/wilayah/<provinsi>/<kab-kota>/` yang membawa
traffic organik terbesarnya. 300 keyword teratas di halaman itu bervolume gabungan
214.380 pencarian per bulan, dengan keyword difficulty hampir semua 0–28. Posisi
apiindonesia.id kebanyakan 11 ke bawah, jadi masih ada ruang.

## Di luar scope

- Halaman sendiri untuk kecamatan, desa/kelurahan, atau per kode pos.
- Peta, batas wilayah (boundaries), koordinat, luas, dan data penduduk.
- Pencarian interaktif, filter, atau komponen yang memanggil API saat halaman dibuka.
- Perubahan pada produk Regional Indonesia di `api.orvix.id`, docs, atau dashboard.
- Versi bahasa Inggris, iklan, dan artikel blog pendamping.
- Klaim bahwa data ini resmi, terverifikasi, atau mewakili Kemendagri.

## Aktor dan alur

1. **Pengunjung dari Google** membuka halaman provinsi atau kabupaten/kota.
   - Halaman provinsi: nama provinsi, kode, daftar kabupaten/kota (tertaut ke
     halamannya), jumlah kabupaten dan kota.
   - Halaman kabupaten/kota: nama, kode, provinsi induk, daftar kecamatan dengan
     kodenya, dan kode pos per kecamatan (bentuknya diputuskan di K3).
   - Setiap halaman: breadcrumb (Wilayah → provinsi → kab/kota), sumber dan tanggal
     data, tautan ke `/api-store/regional-indonesia` dengan contoh request untuk
     wilayah yang sedang dibuka.
2. **Halaman indeks `/wilayah`** berisi daftar 38 provinsi.
3. **Build**: snapshot data wilayah ada di repo → `scripts/routes.mjs` membangkitkan
   route → prerender → sitemap. Tidak ada panggilan jaringan ke sumber data saat build.
4. **Owner/editor** memperbarui snapshot saat Kepmendagri baru terbit, lewat satu
   script yang menulis ulang file data dan diff-nya bisa direview di PR.

## Contoh konkret

| Input / situasi | Hasil yang diharapkan |
|---|---|
| Buka `/wilayah/bali` | H1 "Provinsi Bali", kode 51, daftar 9 kabupaten/kota tertaut, tautan ke API Regional |
| Buka `/wilayah/jawa-tengah/kabupaten-rembang` | H1 "Kabupaten Rembang", kode 33.17, induk Jawa Tengah, daftar kecamatan dan kode posnya |
| Dua wilayah bernama sama ("Kabupaten Bandung" dan "Kota Bandung") | Dua halaman berbeda, slug berbeda, tidak tertukar |
| Nama berubah atau wilayah baru di Kepmendagri berikutnya | Snapshot diperbarui; route lama tanpa pasangan mendapat keputusan K7 (redirect atau 404), bukan halaman kosong |
| Snapshot hilang atau skemanya tidak cocok | Build gagal dengan pesan jelas, tidak menghasilkan halaman kosong |
| Halaman dibuka tanpa JavaScript | Semua daftar wilayah dan kode pos ada di HTML statis |
| URL wilayah yang tidak ada (`/wilayah/bali/kota-xyz`) | Halaman 404 noindex yang sudah ada |

## Aturan

Lihat [invariants.md](invariants.md): WIL-PAGE-001 sampai WIL-PAGE-012.

## Keputusan

| # | Keputusan |
|---|---|
| K1 | Halaman di `orvix.id/wilayah/…`, bukan subdomain atau situs terpisah. |
| K2 | Halaman untuk provinsi dan kabupaten/kota saja (±552 + indeks). Kecamatan hanya sebagai daftar di halaman kab/kota. |
| K3 | Kode pos ditampilkan per kecamatan di halaman kab/kota. |
| K4 | Snapshot disalin ke repo dari `cahyadsn/wilayah` (MIT, rujukan Kepmendagri No. 300.2.2-2430 Tahun 2025) dan `sooluh/kodepos` (Apache-2.0), dengan atribusi. Bukan dari `emsifa` (tanpa file LICENSE) dan bukan dari `api.orvix.id` saat build. |
| K5 | Isi tambahan per kab/kota: ibukota saja. |
| K6 | Waktu build diukur di PR. Kalau prerender menambah lebih dari 10 menit di Vercel, halaman wilayah dibangkitkan langsung sebagai HTML tanpa browser. |
| K7 | Wilayah yang hilang/berganti nama di snapshot baru: redirect 301 ke induknya, dicatat di file mapping. |
| K8 | Ukuran: impresi dan klik `/wilayah/` di GSC, 8 minggu setelah live, dibandingkan titik nol. |

## Keputusan terbuka

- Target angka GSC untuk K8. Tidak menghalangi pembangunan.
