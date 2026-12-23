---
title: "NPWP 16 Digit: Konversi dari 15 Digit dan NITKU"
description: Kapan NPWP 15 digit cukup ditambah angka 0, kapan harus diganti NIK atau NITKU, dan cara menyiapkan kolom serta validasinya di aplikasi.
date: 2026-12-24
keyword: NPWP 16 digit
cover_query: "tax documents calculator desk"
cover: https://images.unsplash.com/photo-1707902665498-a202981fb5ac?ixid=M3wyNzE0OTV8MHwxfHNlYXJjaHwzfHx0YXglMjBkb2N1bWVudHMlMjBjYWxjdWxhdG9yJTIwZGVza3xlbnwxfDB8fHwxNzk4MDUyNTU4fDA&ixlib=rb-4.1.0
cover_alt: "Orang mencatat sambil memakai kalkulator di meja kerja"
cover_author: "Jakub Żerdzicki"
cover_author_url: https://unsplash.com/@jakubzerdzicki?utm_source=omniflow_content_hub&utm_medium=referral
cover_source_url: https://unsplash.com?utm_source=omniflow_content_hub&utm_medium=referral
---

NPWP 16 digit untuk badan usaha, instansi pemerintah, dan orang pribadi bukan penduduk diperoleh dengan menambahkan angka 0 di depan NPWP 15 digit. Orang pribadi yang merupakan penduduk memakai NIK, jadi nomor lamanya tidak cukup ditambah nol. NPWP cabang diganti nomor lain bernama NITKU.

Tiga perlakuan itu menentukan cara Anda memigrasikan data pelanggan dan pemasok. Skrip yang menambahkan nol ke semua baris akan menghasilkan nomor 16 digit yang terlihat rapi, tetapi keliru untuk pelanggan perorangan dan kantor cabang.

## Aturan yang menentukan bentuk NPWP

[PER-7/PJ/2025](https://jdih.kemenkeu.go.id/dok/per-7pj2025) membagi NPWP menjadi dua bentuk. Penduduk memakai NIK yang sudah diaktivasi sebagai NPWP. Orang pribadi bukan penduduk, badan, dan instansi pemerintah memakai nomor 16 digit yang dihasilkan sistem Direktorat Jenderal Pajak (DJP).

Cara mengubah nomor lama ada di [PMK 112/PMK.03/2022 beserta perubahannya](https://jdih.kemenkeu.go.id/download/b0704e44-4871-4180-a453-ad3246d7a8bd/PMK%20112%202022.pdf). Pasal 7 mengatur penambahan angka 0 di depan untuk kelompok kedua. Pasal 3 mengarahkan penduduk ke NIK, dan Pasal 9 mengatur pemberian nomor identitas tempat kegiatan usaha atau NITKU kepada wajib pajak cabang.

| Pemilik nomor | Nomor 15 digit yang lama | Nomor yang dipakai sekarang |
| --- | --- | --- |
| Badan usaha pusat | Berakhiran `000` | `0` diikuti 15 digit lama |
| Instansi pemerintah | 15 digit | `0` diikuti 15 digit lama |
| Orang pribadi bukan penduduk | 15 digit | `0` diikuti 15 digit lama |
| Orang pribadi penduduk | 15 digit | NIK yang sudah diaktivasi |
| Kantor cabang | Berakhiran selain `000` | NPWP pusat ditambah NITKU cabang |

Ada satu keadaan khusus. Pasal 2 ayat (5) PER-7/PJ/2025 menyebut penduduk yang datanya belum padan saat aturan itu berlaku diberi nomor 16 digit dari sistem DJP, dan mereka harus memperbarui data untuk mengaktivasi NIK. Akibatnya, nomor 16 digit milik perorangan belum tentu sebuah NIK. Hindari menebak tanggal lahir atau alamat pelanggan dari kolom NPWP.

## Apa itu NITKU dan berapa digitnya?

NITKU menandai lokasi usaha. Nomor ini terdiri dari [22 digit, yaitu 16 digit NPWP atau NIK ditambah 6 digit nomor urut](https://news.ddtc.co.id/literasi/kamus/1811417/update-2025-apa-itu-nomor-identitas-tempat-kegiatan-usaha-nitku). Menurut [penjelasan DJP yang dikutip DDTCNews](https://news.ddtc.co.id/berita/nasional/1803783/berbeda-dengan-cabang-nitku-pusat-memiliki-akhiran-000000), kantor pusat mendapat akhiran `000000`, sedangkan cabang mendapat `000001` dan seterusnya.

Contoh dengan nomor yang jelas fiktif:

- NPWP pusat lama: `99.999.999.9-999.000`
- NPWP 16 digit: `0999999999999000`
- NITKU pusat: `0999999999999000000000`
- NITKU cabang pertama: `0999999999999000000001`

Cabang tidak lagi memiliki NPWP sendiri di Coretax. Untuk bukti potong yang dibuat cabang, [Coretaxpedia](https://pajak.go.id/id/coretaxpedia/apa-itu-tku) meminta pencantuman NPWP pusat dengan NITKU cabang tersebut. Aplikasi penggajian atau faktur Anda karena itu memerlukan dua kolom.

Jangan membuat nomor urut cabang dari tiga digit terakhir NPWP lama. Cabang berakhiran `003` belum tentu mendapat `000003`, sebab nomor urutnya diberikan oleh sistem DJP. Minta NITKU dari pelanggan.

## Fungsi untuk memilah data lama

Sebelum mengubah basis data, pilah setiap baris menurut tindakan yang dibutuhkan. Fungsi berikut hanya menambahkan nol jika jenis wajib pajaknya diketahui dan nomornya milik pusat.

```js
const TAMBAH_NOL = ["badan", "instansi", "pribadi-asing"];

function siapkanNpwp(input, jenis) {
  if (typeof input !== "string") return { status: "periksa", alasan: "bukan teks" };
  const angka = input.replace(/[.\-\s]/g, "");
  if (!/^[0-9]+$/.test(angka)) return { status: "periksa", alasan: "ada karakter lain" };

  if (angka.length === 22) {
    return { status: "siap", npwp: angka.slice(0, 16), nitku: angka };
  }
  if (angka.length === 16) return { status: "siap", npwp: angka };
  if (angka.length !== 15) {
    return { status: "periksa", alasan: `${angka.length} digit` };
  }

  if (!angka.endsWith("000")) return { status: "minta-nitku" };
  if (jenis === "pribadi-penduduk") return { status: "minta-nik" };
  if (TAMBAH_NOL.includes(jenis)) return { status: "siap", npwp: "0" + angka };
  return { status: "periksa", alasan: "jenis wajib pajak belum diketahui" };
}
```

Jalankan dengan contoh ini untuk memastikan setiap cabang logikanya bekerja:

```js
siapkanNpwp("99.999.999.9-999.000", "badan");
// { status: "siap", npwp: "0999999999999000" }
siapkanNpwp("99.999.999.9-999.000", "pribadi-penduduk");
// { status: "minta-nik" }
siapkanNpwp("99.999.999.9-999.001", "badan");
// { status: "minta-nitku" }
siapkanNpwp("99999999999000", "badan");
// { status: "periksa", alasan: "14 digit" }
```

Kasus terakhir sering muncul pada data dari spreadsheet. Kolom bertipe angka [membuang nol di depan](https://support.microsoft.com/id-id/office/menjaga-angka-nol-di-depan-dan-angka-besar-1bf7b935-36e1-4985-842f-5dfa51f85fe7), sehingga nomor lama yang diawali nol tersisa 14 digit. Fungsi ini sengaja tidak menambalnya. Nomor 14 digit juga bisa berasal dari satu angka yang tidak terketik, dan menambahkan nol akan menyembunyikan kesalahan itu.

Akhiran `000` [membedakan pusat dari cabang](https://www.online-pajak.com/pajak/status-pusat-cabang-npwp/), tetapi [nomor lama perorangan juga memakainya](https://klikpajak.id/blog/ketahui-arti-kode-npwp-anda/). Karena itu, jenis wajib pajak harus datang dari data pelanggan Anda sendiri.

## Rancang kolom yang tidak merusak nomor

Simpan semua nomor sebagai teks dan pisahkan identitas dari lokasi. Skema minimal berikut menahan panjang yang salah serta NITKU yang tidak cocok dengan NPWP induknya.

```sql
CREATE TABLE identitas_pajak (
  pelanggan_id INTEGER PRIMARY KEY,
  jenis        VARCHAR(20) NOT NULL,
  npwp         CHAR(16) CHECK (length(npwp) = 16),
  npwp_lama    VARCHAR(15),
  status_data  VARCHAR(20) NOT NULL DEFAULT 'periksa'
);

CREATE TABLE tempat_usaha (
  nitku CHAR(22) PRIMARY KEY,
  npwp  CHAR(16) NOT NULL,
  nama  VARCHAR(100) NOT NULL,
  CHECK (length(nitku) = 22 AND substr(nitku, 1, 16) = npwp)
);
```

Pertahankan `npwp_lama`. Dokumen yang terbit dengan NPWP 15 digit sebelum 1 Juli 2024 tetap berlaku tanpa pembetulan menurut Pasal 13 PMK 112, sehingga tim Anda masih perlu mencari arsip dengan nomor tersebut.

## Urutan migrasi yang bisa diulang

1. Salin kolom NPWP lama ke `npwp_lama` tanpa mengubah formatnya.
2. Lengkapi jenis wajib pajak untuk setiap pelanggan. Baris yang belum jelas dibiarkan berstatus `periksa`.
3. Jalankan fungsi pemilah dan simpan statusnya. Hitung jumlah baris per status sebelum menulis nomor baru.
4. Kirim permintaan data kepada pelanggan berstatus `minta-nik` dan `minta-nitku`.
5. Ubah formulir agar menerima 16 digit, kemudian tampilkan kolom NITKU hanya jika transaksi melibatkan lokasi usaha tertentu.

Untuk data dalam jumlah besar, periksa layanan pemadanan DJP. Pasal 12 PMK 112 menyediakan pemadanan elektronik bagi pihak lain yang mensyaratkan NPWP, berdasarkan nomor lama dan nama wajib pajak. Hasil resmi seperti itu lebih kuat daripada aturan panjang digit di aplikasi.

## Mengisi NPWP dari foto kartu

Pemasok sering mengirim foto kartu NPWP dengan format 15 digit. [API OCR NPWP](/api-store/npwp-ocr) dari Orvix membaca kartu tersebut menjadi JSON. Menurut [dokumentasinya](https://docs.orvix.id/id/api-store/npwp-ocr), respons memuat `nomor_npwp` seperti tertulis di kartu serta rincian `npwp_16`, `kode_kpp`, dan `is_pusat`.

Jangan langsung menyimpan `npwp_16` untuk semua orang. Cocokkan dulu dengan jenis wajib pajak memakai aturan di atas, dan mintalah pemeriksaan manual ketika `needs_review` bernilai `true`. API ini membaca tulisan pada kartu. Status pajak dan keaktifan NPWP tetap perlu dicek lewat layanan DJP.

Pelanggan perorangan akan memberi Anda NIK, dan nomor itu punya aturan tanggal serta kode wilayah sendiri. Fungsi pemeriksanya ada di artikel [arti NIK KTP dan cara memvalidasinya](/blog/arti-nik-ktp).
