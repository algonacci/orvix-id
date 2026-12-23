---
title: "API Wilayah Indonesia: Beda Kode BPS dan Kemendagri"
description: Kode 3171 bisa berarti Jakarta Selatan atau Jakarta Pusat. Kenali sistem kode di API wilayah sebelum memakainya di formulir alamat.
date: 2026-12-24
keyword: API wilayah Indonesia
cover_query: "indonesia map islands aerial"
cover: https://images.unsplash.com/photo-1745917784557-a93bf209232c?ixid=M3wyNzE0OTV8MHwxfHNlYXJjaHwyfHxpbmRvbmVzaWElMjBtYXAlMjBpc2xhbmRzJTIwYWVyaWFsfGVufDF8MHx8fDE3OTgwNTI1NTN8MA&ixlib=rb-4.1.0
cover_alt: "Gugusan pulau kecil berhutan di laut biru kehijauan"
cover_author: "Erick Morales Oyola"
cover_author_url: https://unsplash.com/@ejmoralesoyola?utm_source=omniflow_content_hub&utm_medium=referral
cover_source_url: https://unsplash.com?utm_source=omniflow_content_hub&utm_medium=referral
---

Sebelum memakai API wilayah Indonesia, cari tahu apakah kodenya mengikuti BPS atau Kemendagri. Keduanya memakai angka dengan bentuk mirip, tetapi artinya sering berbeda. Kode `3171` berarti Jakarta Selatan dalam daftar BPS dan Jakarta Pusat dalam daftar Kemendagri.

Formulir alamat Anda akan tetap terlihat normal walaupun kedua sistem tercampur. Masalahnya baru muncul saat kode itu dikirim ke layanan lain, misalnya untuk mengambil prakiraan cuaca atau mencocokkan NIK.

## Dua sistem kode dengan angka yang sama

BPS menyusun kode wilayah untuk kegiatan statistik. Dalam [Peraturan Kepala BPS Nomor 55 Tahun 2017](https://ppid.bps.go.id/upload/doc/Perka_BPS_Nomor_55_Tahun_2017_tentang_Kode_dan_Nama_Wilayah_Kerja_Statistik_Tahun_2017_1659513743.pdf), Jakarta Selatan tercatat sebagai `3171` dan Jakarta Pusat `3173`. Kemendagri punya daftar sendiri untuk administrasi pemerintahan, dan di sana Jakarta Pusat bernomor `31.71` serta Jakarta Selatan `31.74`.

Untuk mengukur selisihnya, kami membandingkan dua versi data dari proyek terbuka [API Wilayah Indonesia milik Emsifa](https://github.com/emsifa/api-wilayah-indonesia) pada 24 Desember 2026. Versi lamanya memakai pola kode BPS dengan 34 provinsi. Versi 2 memakai kode Kemendagri dengan 38 provinsi. Keduanya memuat 514 kabupaten dan kota, dan lebih dari 160 kode menunjuk daerah yang berbeda.

| Kode | Versi lama, pola BPS | Versi 2, Kemendagri |
| --- | --- | --- |
| `1101` | Kabupaten Simeulue | Kabupaten Aceh Selatan |
| `1275` | Kota Medan | Kota Binjai |
| `3171` | Kota Jakarta Selatan | Kota Administrasi Jakarta Pusat |
| `3174` | Kota Jakarta Barat | Kota Administrasi Jakarta Selatan |
| `7308` | Kabupaten Maros | Kabupaten Bone |
| `94` | Papua | Papua Tengah |

Kode banyak daerah di Jawa kebetulan sama, seperti `3273` untuk Kota Bandung. Pengujian dengan beberapa alamat di Bandung atau Surabaya karena itu bisa lolos walaupun sistem kodenya salah. Pakai Jakarta atau Medan sebagai contoh uji.

## Cara mengenali sistem kode dalam satu menit

Ambil nama untuk kode `3171` dari sumber yang ingin Anda pakai. Fungsi kecil ini mengubah pemeriksaan tersebut menjadi tes otomatis.

```js
function kenaliSistemKode(daftarKabupaten) {
  const uji = daftarKabupaten.find(
    ({ id }) => String(id).replaceAll(".", "") === "3171"
  );
  if (/pusat/i.test(uji?.name ?? "")) return "kemendagri";
  if (/selatan/i.test(uji?.name ?? "")) return "bps";
  return "tidak dikenal";
}

const basis = "https://www.emsifa.com/api-wilayah-indonesia";
const lama = await (await fetch(`${basis}/api/regencies/31.json`)).json();
const baru = await (await fetch(`${basis}/v2/regencies/31.json`)).json();

console.log(kenaliSistemKode(lama));      // bps
console.log(kenaliSistemKode(baru.data)); // kemendagri
```

Panjang kode memberi petunjuk tambahan pada tingkat kecamatan. Kode BPS memakai tujuh digit, seperti `3171010`, sedangkan Kemendagri memakai enam digit, seperti `317101`. Pada tingkat desa atau kelurahan keduanya sepanjang 10 digit, jadi panjang saja tidak cukup untuk membedakannya.

Jalankan tes ini setiap kali memperbarui data. Penyedia bisa mengganti sistem kode saat merilis versi baru, seperti yang terjadi antara dua versi di atas.

## Pilih kode menurut tujuan pemakaiannya

Untuk alamat, pengiriman, dan data kependudukan, pakai kode Kemendagri. [Prakiraan cuaca BMKG](/blog/api-bmkg-gempa-dan-cuaca) juga meminta kode desa dalam format ini, misalnya `31.71.01.1001`. Kode BPS diperlukan ketika Anda menggabungkan data dengan tabel statistik BPS.

Jika aplikasi membutuhkan keduanya, simpan di dua kolom dengan nama yang jelas, seperti `kode_kemendagri` dan `kode_bps`. Kolom bernama `kota_id` tidak memberi tahu rekan Anda angka mana yang tersimpan di dalamnya.

Berikut pilihan sumber data yang bisa dipertimbangkan:

| Sumber | Bentuk | Catatan |
| --- | --- | --- |
| [Emsifa versi 2](https://github.com/emsifa/api-wilayah-indonesia) | Berkas JSON statis tanpa API key | Kode Kemendagri memakai titik, tingkat desa memuat kode pos |
| [cahyadsn/wilayah](https://github.com/cahyadsn/wilayah) | Berkas SQL | Mengikuti Kepmendagri Nomor 300.2.2-2430 Tahun 2025 |
| [sooluh/kodepos](https://github.com/sooluh/kodepos) | Aplikasi pencarian kode pos | Pengelolanya menyarankan Anda memasangnya di server sendiri untuk produksi |
| [API data wilayah Orvix](/api-store/regional-indonesia) | API dengan API key proyek, gratis | Kode Kemendagri tanpa titik, pencarian kode pos di API yang sama |

Berkas statis cocok untuk purwarupa atau situs tanpa server. Mengimpor SQL memberi Anda kendali penuh, dengan konsekuensi harus memperbarui datanya sendiri. API berguna jika tim tidak ingin merawat tabel wilayah. Batas bawaan API Orvix adalah 60 permintaan per menit untuk setiap key, jadi simpan daftar provinsi dan kabupaten di cache server.

## Kode pos tidak menentukan kelurahan

Banyak formulir meminta kode pos lalu mencoba mengisi kelurahan secara otomatis. Data Emsifa yang kami unduh pada 24 Desember 2026 memuat 83.762 desa dan kelurahan, tetapi hanya 10.632 kode pos. Rata-ratanya sekitar delapan desa untuk satu kode pos.

Contohnya kode pos `16810` di Kabupaten Bogor, yang dipakai sembilan desa dalam satu kecamatan. Kode `10110` hanya dipakai satu kelurahan, yaitu Gambir. Formulir Anda harus siap menangani keduanya.

1. Jika pencarian menghasilkan satu lokasi, isi semua tingkat wilayah dan biarkan pengguna mengubahnya.
2. Jika hasilnya beberapa desa dalam satu kecamatan, isi sampai kecamatan, lalu tampilkan pilihan desa.
3. Jika tidak ada hasil, buka pilihan provinsi sampai desa tanpa menghapus kode pos yang sudah diketik.

Arah sebaliknya lebih mudah ditangani. Setelah pengguna memilih desa, kode pos bisa diisi dari data dan tetap dapat dikoreksi. Simpan kode pos sebagai teks lima karakter.

## Simpan nama bersama kodenya

Kode wilayah berubah ketika pemerintah memekarkan daerah. Kode `94` pada tabel di atas dulu dipakai untuk Papua dan sekarang menunjuk Papua Tengah. Pesanan lama yang hanya menyimpan `94` akan tampil dengan nama provinsi yang salah setelah Anda memperbarui tabel wilayah.

Simpan salinan nama pada saat alamat dibuat, beserta sistem dan versi kodenya:

```json
{
  "desa_kode": "31.71.01.1001",
  "desa_nama": "Gambir",
  "kecamatan_nama": "Gambir",
  "kota_nama": "Kota Administrasi Jakarta Pusat",
  "provinsi_nama": "Daerah Khusus Ibukota Jakarta",
  "kode_pos": "10110",
  "sistem_kode": "kemendagri",
  "versi_kode": "300.2.2-2430/2025"
}
```

Alamat pada faktur lama tetap terbaca seperti saat dibuat, sedangkan laporan bisa dipetakan ulang berdasarkan versi. Cara ini juga membantu ketika Anda menemukan campuran kode BPS dan Kemendagri, karena nama wilayah bisa dipakai untuk memeriksa kodenya.

## Memperbaiki data yang sudah tercampur

Mulai dengan menghitung baris yang nama dan kodenya tidak cocok menurut tabel Kemendagri. Jika hampir semua baris Jakarta gagal sementara Bandung lolos, besar kemungkinan data Anda memakai kode BPS.

Petakan ulang lewat nama provinsi dan nama kabupaten atau kota, lalu sertakan jenis wilayahnya agar Kota Bandung tidak tertukar dengan Kabupaten Bandung. Jangan mengganti kode langsung dengan perintah berurutan seperti `3171` menjadi `3174`, kemudian `3174` menjadi `3173`. Perintah kedua akan ikut mengubah hasil perintah pertama. Tulis hasil pemetaan ke kolom baru, periksa jumlahnya, kemudian hapus kolom lama.

Untuk memeriksa beberapa kode secara manual, buka [daftar kode wilayah dan kode pos per provinsi](/wilayah). Halaman tersebut memakai kode Kemendagri, sehingga Anda bisa langsung melihat apakah angka di database menunjuk kota yang benar.
