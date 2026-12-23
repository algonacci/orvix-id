---
title: Perbedaan KBLI 2020 dan 2025 serta Konversi Kodenya
description: Lihat perubahan kode usaha software, cara konversi KBLI 2020 ke 2025, dan alasan kolom versi wajib ada di database aplikasi Anda.
date: 2026-12-24
keyword: perbedaan KBLI 2020 dan 2025
cover_query: "archive folders business documents"
cover: https://images.unsplash.com/photo-1544396821-4dd40b938ad3?ixid=M3wyNzE0OTV8MHwxfHNlYXJjaHw0fHxhcmNoaXZlJTIwZm9sZGVycyUyMGJ1c2luZXNzJTIwZG9jdW1lbnRzfGVufDF8MHx8fDE3OTgwNTI1NTl8MA&ixlib=rb-4.1.0
cover_alt: "Deretan map arsip berwarna di rak kantor"
cover_author: "Viktor Talashuk"
cover_author_url: https://unsplash.com/@viktortalashuk?utm_source=omniflow_content_hub&utm_medium=referral
cover_source_url: https://unsplash.com?utm_source=omniflow_content_hub&utm_medium=referral
---

Perbedaan KBLI 2020 dan 2025 yang paling terasa bagi aplikasi adalah perubahan kodenya. Sebagian kode tetap, sebagian berganti nomor, dan sebagian dipecah menjadi beberapa kode. Untuk usaha pembuatan software, misalnya, `62019` berubah menjadi `62199`, sedangkan penerbitan software `58200` dipecah menjadi tiga kode.

Aplikasi yang menyimpan kode KBLI tanpa versinya akan kesulitan membaca data lama. Beberapa nomor yang sama bahkan dipakai lagi untuk kegiatan usaha berbeda.

## Apa yang berubah dari KBLI 2020?

KBLI 2025 ditetapkan lewat Peraturan BPS Nomor 7 Tahun 2025 yang diundangkan pada 18 Desember 2025. [BPS mencatat](https://www.bps.go.id/id/news/2025/12/26/832/bps--kbli-2025-permudah-klasifikasi-aktivitas-ekonomi-baru.html) jumlah kategorinya naik dari 21 menjadi 22, yaitu A sampai V. Struktur barunya memuat 87 golongan pokok, 257 golongan, 519 subgolongan, dan 1.560 kelompok usaha. Klasifikasi ini mengikuti ISIC Revisi 5 dan menambah ruang bagi kegiatan seperti platform digital serta perdagangan karbon.

Sistem OSS dan AHU Online [memakai KBLI 2025 sejak 15 Juni 2026](https://news.ddtc.co.id/berita/nasional/1820175/kbli-2025-resmi-dipakai-untuk-perizinan-pelaku-usaha-perlu-tahu-ini). Izin yang terbit sebelumnya tetap berlaku. [Menurut BPS](https://www.bps.go.id/id/news/2026/04/27/898/pemerintah-memastikan-kbli-2025-tidak-memerlukan-perizinan-baru.html), pelaku usaha wajib menyesuaikan sendiri jika maksud, tujuan, atau ruang lingkup usahanya berubah. Jika hanya nomor kodenya yang berganti, sistem mengonversinya secara otomatis.

## Contoh perubahan kode usaha digital

Tabel ini diambil dari [halaman konversi KBLI di OSS](https://oss.go.id/id/kbli/konversi) pada 24 Desember 2026. Buka halaman tersebut dan masukkan kode Anda untuk melihat rinciannya.

| KBLI 2020 | Kegiatan | KBLI 2025 |
| --- | --- | --- |
| `62011` | Pengembangan video game | `62110` |
| `62012` | Pengembangan aplikasi e-commerce | `62191` |
| `62015` | Pemrograman berbasis kecerdasan artifisial | `62194` |
| `62019` | Pemrograman komputer lainnya | `62199` |
| `62029` | Konsultasi komputer lainnya | `62209` |
| `63111` | Pengolahan data | `63101` |
| `63112` | Hosting | `63102` |
| `58200` | Penerbitan software | `58211`, `58219`, `58290` |
| `63122` | Portal web atau platform digital komersial | 33 kode |
| `73100` | Periklanan | `73100` |

Baris `63122` layak diperhatikan oleh pemilik marketplace dan platform. Kode yang dulu menampung hampir semua platform digital sekarang dibagi menurut bidang yang dihubungkan. Platform perantara perdagangan eceran masuk `47901`, perantara akomodasi masuk `55400`, dan perantara kursus masuk `85610`.

Penjual online mengalami hal serupa. Kode `47911`, yang dulu dipakai untuk penjualan makanan, minuman, kosmetik, dan produk sejenis melalui media, dipecah menjadi 12 kode menurut jenis barang.

## Lima jenis konversi dan cara menanganinya

[Panduan konversi OSS](https://oss.go.id/id/kbli/konversi/panduan) membagi perubahan menjadi lima jenis dengan arah dari KBLI 2020 ke KBLI 2025. Di aplikasi, kelimanya cukup diterjemahkan menjadi dua perlakuan.

| Jenis di OSS | Hubungan kode | Perlakuan di aplikasi |
| --- | --- | --- |
| Tetap | 1:1 | Otomatis, lalu perbarui judulnya |
| Berubah | 1:1 | Otomatis |
| Digabung | N:1 | Otomatis, lalu hapus kode ganda |
| Dipecah | 1:N | Minta pengguna memilih |
| Ditata ulang | N:N | Minta pengguna memilih |

Kode yang berstatus tetap pun bisa berganti judul. Contohnya [`47521`](https://oss.go.id/id/kbli/konversi/47521), yang berubah dari perdagangan eceran barang logam untuk bahan konstruksi menjadi perdagangan eceran bahan dan material konstruksi. Nomornya sama, cakupannya lebih luas.

## Mengapa kolom versi wajib ada?

Kode `47523` memperlihatkan risikonya. Pada KBLI 2020, nomor itu berarti perdagangan eceran genteng, batu bata, dan ubin. Dalam konversi, [kode tersebut berubah menjadi `47521`](https://oss.go.id/id/kbli/konversi/47523). Di KBLI 2025, nomor `47523` dipakai lagi untuk [perdagangan eceran perkakas dan peralatan pertukangan](https://oss.go.id/id/kbli/konversi/47919).

Bayangkan skrip konversi yang dijalankan dua kali. Pada putaran pertama, toko genteng berkode `47523` benar menjadi `47521`. Setelah itu sebuah toko perkakas mendaftar dengan kode baru `47523`. Putaran kedua akan mengubah toko perkakas menjadi penjual bahan konstruksi, dan tidak ada pesan kesalahan karena kedua kode sama-sama sah.

Simpan pasangan versi dan kode sejak awal. Jika tabel Anda sekarang hanya berisi kode, tambahkan kolom versi dan isi `2020` untuk data yang dibuat sebelum formulir Anda beralih. Baris yang asal versinya tidak jelas perlu diperiksa manual.

## Fungsi konversi yang aman diulang

Contoh ini memakai potongan kecil tabel konversi. Lengkapi `peta` dari tabel resmi untuk semua kode yang dipakai pelanggan Anda.

```js
const peta = {
  "47521": ["47521"],
  "47523": ["47521"],
  "47525": ["47521"],
  "58200": ["58211", "58219", "58290"],
  "62019": ["62199"],
};

function konversiKbli({ versi, kode }) {
  if (versi === "2025") return { status: "selesai", kode: [kode] };
  if (versi !== "2020") return { status: "periksa-versi", kode: [] };

  const tujuan = peta[kode];
  if (!tujuan) return { status: "tidak-ada-di-tabel", kode: [] };
  if (tujuan.length > 1) return { status: "pilih-manual", kode: tujuan };
  return { status: "selesai", kode: tujuan };
}

function konversiUsaha(daftar) {
  const hasil = daftar.map(konversiKbli);
  const selesai = hasil.filter((h) => h.status === "selesai");
  return {
    kode2025: [...new Set(selesai.flatMap((h) => h.kode))],
    perluDicek: hasil.filter((h) => h.status !== "selesai"),
  };
}
```

Uji dengan toko bangunan yang memiliki tiga kode lama. Ketiganya digabung ke satu kode, jadi hasilnya harus berisi satu entri.

```js
konversiUsaha([
  { versi: "2020", kode: "47521" },
  { versi: "2020", kode: "47523" },
  { versi: "2020", kode: "47525" },
]);
// { kode2025: ["47521"], perluDicek: [] }

konversiKbli({ versi: "2025", kode: "47523" });
// { status: "selesai", kode: ["47523"] }

konversiKbli({ versi: "2020", kode: "58200" });
// { status: "pilih-manual", kode: ["58211", "58219", "58290"] }
```

Pemeriksaan kedua memastikan kode baru tidak ikut dikonversi. Simpan kode sebagai teks karena kategori pertanian memakai kode berawalan nol seperti `01111`.

## Rancang pilihan untuk kode yang dipecah

Saat sebuah kode dipecah, tampilkan calon kodenya beserta judul dan uraian. Untuk `58200`, perusahaan yang menerbitkan aplikasi akuntansi perlu memilih `58290`, sedangkan penerbit game online memilih `58211`. Program tidak bisa mengetahui jawabannya dari kode lama.

Jangan memilih otomatis calon pertama dalam daftar. Untuk pemilik platform berkode `63122`, calon pertama di OSS adalah perantara penjualan tenaga listrik, yang hampir pasti keliru. Kelompokkan 33 pilihannya berdasarkan bidang usaha, atau sediakan pencarian kata kunci.

Tampilkan juga kode lama di layar. Pengguna masih memegang dokumen dengan nomor KBLI 2020 dan perlu memastikan bahwa pilihan barunya merujuk ke kegiatan yang sama. Aplikasi Anda hanya membantu memilih, sedangkan [keterangan OSS sendiri](https://oss.go.id/id/kbli/konversi/panduan) menyebut informasi konversinya sebagai referensi dan bukan keputusan hukum.

## Mencari kode KBLI 2025 dari aplikasi

Setelah konversi selesai, formulir baru sebaiknya langsung mencari di KBLI 2025. [API KBLI 2025](/api-store/kbli-indonesia) dari Orvix menyediakan pencarian judul lewat parameter `q`, serta penelusuran turunan dengan `level` dan `parent`.

```bash
curl "https://api.orvix.id/v1/kbli/codes?q=perangkat%20lunak&page=1&size=20" \
  -H "Authorization: Bearer $ORVIX_API_KEY"
```

Untuk satu kode, panggil `/v1/kbli/codes/62199`. API ini gratis dan hanya memuat KBLI 2025, jadi tabel konversi dari KBLI 2020 tetap Anda ambil dari BPS atau OSS. Simpan `versi: "2025"` pada setiap pilihan yang berasal dari pencarian ini.

Jika formulir usaha Anda juga meminta nomor pajak, siapkan kolomnya sekaligus. Data badan usaha dan cabang membutuhkan perlakuan berbeda, seperti dijelaskan dalam [panduan NPWP 16 digit dan NITKU](/blog/npwp-16-digit).
