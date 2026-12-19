# Invariant halaman wilayah

Setiap aturan harus selalu benar setelah `bun run build:static`. Kolom "Cek" adalah
cara membuktikannya; semuanya masuk `bun run test` kecuali disebut lain.

| ID | Aturan | Cek |
|---|---|---|
| WIL-PAGE-001 | Setiap provinsi dan kabupaten/kota di snapshot punya tepat satu halaman canonical; jumlah halaman wilayah = jumlah record snapshot + 1 indeks. | unit: bandingkan route inventory dengan snapshot |
| WIL-PAGE-002 | Halaman untuk sebuah slug menampilkan nama dan kode dari record snapshot yang sama; tidak ada nama/kode yang tertukar antar wilayah. | integration: parse HTML prerender, cocokkan H1 + kode dengan record per slug |
| WIL-PAGE-003 | Daftar wilayah turunan di sebuah halaman sama persis dengan record snapshot yang kodenya berawalan kode halaman itu: tidak ada yang hilang, tidak ada tambahan. | integration: bandingkan himpunan kode di HTML dengan snapshot |
| WIL-PAGE-004 | Slug unik di seluruh halaman wilayah, dan slug untuk satu kode tidak berubah antar build kecuali lewat file mapping K7. | unit: slug map ter-commit dibandingkan dengan hasil generator |
| WIL-PAGE-005 | Semua halaman wilayah ada di sitemap dengan canonical ke dirinya sendiri dan tidak noindex; `lastmod` = tanggal snapshot, bukan tanggal build. | integration: test SEO yang ada diperluas ke `/wilayah/` |
| WIL-PAGE-006 | Setiap halaman wilayah menaut ke halaman induknya dan ke `/api-store/regional-indonesia`; JSON-LD `BreadcrumbList` sama dengan breadcrumb yang terlihat. | integration: parse HTML + JSON-LD |
| WIL-PAGE-007 | Setiap halaman menampilkan sumber data (Kepmendagri, repo hulu dan lisensinya) dan tanggal snapshot. | integration: cari blok atribusi di HTML |
| WIL-PAGE-008 | Teks halaman tidak menyebut data sebagai "resmi", "terverifikasi", atau berasal langsung dari Kemendagri. | lint: daftar frasa terlarang pada template dan data |
| WIL-PAGE-009 | Title ≤60 karakter dan description ≤155 karakter, unik di seluruh situs. | test SEO yang ada, cakupannya ditambah route wilayah |
| WIL-PAGE-010 | Build gagal dengan pesan jelas bila snapshot tidak ada, kosong, atau tidak cocok skema; tidak pernah menghasilkan halaman wilayah kosong. | unit: generator dengan snapshot rusak harus throw |
| WIL-PAGE-011 | Seluruh daftar wilayah dan kode pos ada di HTML statis; halaman wilayah tidak memanggil API apa pun saat dibuka. | integration: HTML prerender tanpa JS + cek tidak ada `fetch` di chunk halaman wilayah |
| WIL-PAGE-012 | Route, metadata, dan sitemap halaman non-wilayah tidak berubah karena fitur ini. | integration: snapshot route inventory non-wilayah sebelum/sesudah |
