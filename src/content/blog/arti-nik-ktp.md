---
title: "Arti NIK KTP: Struktur 16 Digit dan Validasinya"
description: Baca kode wilayah, tanggal lahir, dan nomor urut dalam NIK, lalu periksa strukturnya di formulir tanpa menganggapnya sebagai bukti identitas.
date: 2026-12-24
keyword: arti NIK KTP
cover_query: "identity card form desk"
cover: https://images.unsplash.com/photo-1671376354601-30bb062e2eb2?ixid=M3wyNzE0OTV8MHwxfHNlYXJjaHwxfHxpZGVudGl0eSUyMGNhcmQlMjBmb3JtJTIwZGVza3xlbnwxfDB8fHwxNzk4MDUyNTU1fDA&ixlib=rb-4.1.0
cover_alt: "Kartu identitas dalam wadah gantungan di atas meja putih"
cover_author: "jim"
cover_author_url: https://unsplash.com/@skill01?utm_source=omniflow_content_hub&utm_medium=referral
cover_source_url: https://unsplash.com?utm_source=omniflow_content_hub&utm_medium=referral
---

Arti NIK KTP bisa dibaca dari tiga kelompok angka. Enam digit pertama adalah kode wilayah saat pemiliknya mendaftar, enam digit berikutnya tanggal lahir, dan empat digit terakhir nomor urut penerbitan. Pada NIK perempuan, tanggal lahirnya ditambah 40. Susunan ini diatur dalam [Pasal 31 PP Nomor 40 Tahun 2019](https://peraturan.go.id/files/pp40-2019bt.pdf).

Bagi Anda yang membuat formulir pendaftaran, susunan tersebut cukup untuk menangkap salah ketik. Susunan yang benar belum membuktikan bahwa nomor itu terdaftar atau dimiliki orang yang mengisinya.

## Cara membaca 16 digit NIK

Contoh berikut memakai nomor fiktif `0000005508950000`. Kode wilayah `000000` sengaja dipilih agar nomor ini tidak menunjuk ke kecamatan mana pun.

| Posisi | Angka | Arti |
| --- | --- | --- |
| 1 sampai 2 | `00` | Provinsi |
| 3 sampai 4 | `00` | Kabupaten atau kota |
| 5 sampai 6 | `00` | Kecamatan |
| 7 sampai 8 | `55` | Tanggal lahir. Karena lebih dari 40, pemiliknya perempuan dan tanggalnya 15 |
| 9 sampai 10 | `08` | Bulan lahir, yaitu Agustus |
| 11 sampai 12 | `95` | Dua digit terakhir tahun lahir |
| 13 sampai 16 | `0000` | Nomor urut penerbitan |

Untuk laki-laki dengan tanggal lahir yang sama, posisi 7 sampai 8 berisi `15`. Jadi rentang yang masuk akal di posisi itu adalah 01 sampai 31 untuk laki-laki dan 41 sampai 71 untuk perempuan. Angka 35 atau 80 pasti salah.

Ada satu pengecualian pada kode wilayah. WNI di luar negeri yang belum memiliki nomor identitas mendapat nomor dengan awalan 99, disusul tiga digit kode negara dan satu digit kode perwakilan. Ketentuannya ada di Pasal 32 peraturan yang sama. Formulir yang hanya menerima kode provinsi dalam negeri akan menolak mereka.

## Kode wilayah belum tentu cocok dengan alamat sekarang

Pasal 30 menyebut NIK berlaku seumur hidup dan tidak mengikuti perubahan domisili. Orang yang mendaftar di Medan lalu pindah ke Surabaya tetap membawa kode wilayah Medan. Karena itu, jangan menolak pendaftar hanya karena enam digit pertamanya berbeda dari alamat di formulir.

Kode wilayah juga berubah ketika pemerintah memekarkan daerah, sedangkan NIK yang sudah terbit tetap sama. [Dokumentasi NIK Parser Orvix](https://docs.orvix.id/id/api-store/nik-parser-indonesia) memberi contoh kode `9101` milik Merauke, yang kini tercatat di Papua Selatan. Jika tabel wilayah Anda hanya berisi kode terbaru, NIK lama semacam itu akan terlihat keliru.

Perlakuan yang lebih aman adalah memberi tanda. Tampilkan pesan seperti “Kode wilayah pada NIK tidak kami kenali. Periksa lagi angkanya”, lalu biarkan pengguna melanjutkan setelah memastikan nomornya sesuai kartu.

## Simpan NIK sebagai teks

NIK terlihat seperti angka, tetapi menyimpannya sebagai angka bisa mengubah isinya. Di JavaScript, bilangan bulat terbesar yang dijamin tepat adalah [9.007.199.254.740.991](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER). Nilai 16 digit yang diawali 91 ke atas sudah melewati batas tersebut, dan awalan 91 sampai 96 dipakai provinsi-provinsi di Papua.

```js
Number("9600000000000001"); // 9600000000000000
```

Digit terakhirnya berubah tanpa pesan kesalahan. Pengujian dengan NIK dari Jawa tidak akan memperlihatkan masalah ini karena nilainya masih di bawah batas.

Excel punya masalah serupa untuk semua NIK. [Microsoft menjelaskan](https://support.microsoft.com/id-id/office/menjaga-angka-nol-di-depan-dan-angka-besar-1bf7b935-36e1-4985-842f-5dfa51f85fe7) bahwa presisi maksimumnya 15 digit, sehingga digit ke-16 dibulatkan menjadi nol. Jika Anda menerima data dari spreadsheet dan hampir semua NIK berakhiran nol, minta berkas asalnya dengan kolom berformat teks. Digit yang hilang tidak bisa dipulihkan dari berkas yang sudah rusak.

Di basis data, pakai `CHAR(16)` atau `VARCHAR(16)`. Di JSON, kirim NIK dalam tanda kutip.

## Kode untuk memeriksa struktur NIK

Fungsi ini memeriksa format, rentang tanggal, dan keberadaan tanggal di kalender. Anda bisa menjalankannya di browser atau Node.js.

```js
const POLA_NIK = /^[0-9]{6}(0[1-9]|[12][0-9]|3[01]|4[1-9]|[56][0-9]|7[01])(0[1-9]|1[0-2])[0-9]{6}$/;

function bacaNik(nik) {
  if (typeof nik !== "string" || !POLA_NIK.test(nik)) {
    return { valid: false, alasan: "format" };
  }

  const hari = Number(nik.slice(6, 8));
  const bulan = Number(nik.slice(8, 10));
  const duaDigitTahun = Number(nik.slice(10, 12));
  const tanggal = hari > 40 ? hari - 40 : hari;

  const tahunMungkin = [1900, 2000]
    .map((abad) => abad + duaDigitTahun)
    .filter((tahun) => {
      const t = new Date(Date.UTC(tahun, bulan - 1, tanggal));
      return t.getUTCMonth() === bulan - 1 && t <= new Date();
    });
  if (tahunMungkin.length === 0) return { valid: false, alasan: "tanggal" };

  return {
    valid: true,
    kodeWilayah: nik.slice(0, 6),
    jenisKelamin: hari > 40 ? "P" : "L",
    tanggal,
    bulan,
    tahunMungkin,
  };
}
```

Pola `[0-9]` dipakai alih-alih `\d` supaya aman saat Anda memindahkannya ke bahasa lain. Di Python, misalnya, `\d` pada teks Unicode juga cocok dengan angka dari aksara lain.

Uji dengan beberapa nomor fiktif sebelum memasangnya di formulir:

| Masukan | Hasil | Yang diuji |
| --- | --- | --- |
| `0000005508950000` | valid, P, 15 Agustus, tahun 1995 | Tanggal ditambah 40 |
| `0000001508100000` | valid, L, tahun 1910 atau 2010 | Abad yang ambigu |
| `0000003002990000` | tidak valid, tanggal | 30 Februari |
| `0000002902010000` | tidak valid, tanggal | 29 Februari di luar tahun kabisat |
| `0000003508950000` | tidak valid, format | Tanggal 35 |

Baris kedua menunjukkan batas informasi dalam NIK. Dua digit tahun tidak menyebut abadnya, jadi angka `10` bisa berarti 1910 atau 2010. Tanyakan tanggal lahir lengkap jika aplikasi Anda memerlukan usia, lalu cocokkan dengan NIK. Jangan mengisi usia dari NIK tanpa konfirmasi.

## Apa yang tidak bisa dibuktikan oleh struktur NIK?

Siapa pun bisa menyusun 16 digit yang lolos fungsi tadi. Validasi struktur tidak mengetahui apakah nomor pernah diterbitkan, siapa pemiliknya, atau apakah orang di depan layar adalah pemilik tersebut. Jika produk Anda wajib memastikan identitas, misalnya untuk membuka rekening, Anda membutuhkan proses verifikasi yang terpisah.

Pakai validasi struktur untuk pekerjaan yang lebih kecil, yaitu mengurangi salah ketik, menandai baris rusak saat mengimpor data, dan membandingkan NIK dengan tanggal lahir yang diisi pengguna. Tulis pesan yang menyebut masalahnya. “Tanggal lahir di NIK tidak sama dengan tanggal yang Anda isi” lebih membantu daripada “NIK tidak valid”.

## Menambahkan nama wilayah lewat API

Fungsi di atas hanya mengembalikan kode wilayah. Untuk memperoleh nama provinsi, kabupaten atau kota, dan kecamatannya, Anda perlu tabel wilayah. Anda bisa mencoba pembacaan struktur di [cek struktur NIK](/cek-nik) tanpa mengirim nomor ke server, atau memakai [API NIK Parser Indonesia](/api-store/nik-parser-indonesia) dari Orvix yang gratis dipanggil dengan API key proyek.

```bash
curl -X POST "https://api.orvix.id/v1/nik/parse" \
  -H "Authorization: Bearer $ORVIX_API_KEY" \
  -H "Content-Type: application/json" \
  --data "{\"nik\":\"$NIK\"}"
```

Periksa `structurally_valid` dan `issues` pada jawabannya. Status HTTP 200 berarti nomornya bisa diurai, sedangkan tanggal atau wilayah yang tidak dikenali dilaporkan di `issues`. Tahun lahir di respons juga ditandai sebagai perkiraan. API ini tidak menghubungi Dukcapil.

Perhatikan bahwa NIK dikirim lewat isi permintaan. Hindari menaruhnya di alamat URL karena URL mudah tersalin ke log server dan riwayat browser. Periksa pula apakah alat pemantau kesalahan di aplikasi Anda ikut merekam isi formulir.

Jika pengguna mengunggah foto kartu, [API OCR KTP](/api-store/ktp-ocr) bisa mengisi NIK dan tanggal lahir sekaligus. Jalankan `bacaNik` pada hasilnya dan bandingkan kedua nilai tersebut. Perbedaan biasanya cukup menjadi alasan untuk meminta pengguna memeriksa isian. Untuk mencocokkan enam digit pertama dengan data alamat, baca dulu [perbedaan kode wilayah BPS dan Kemendagri](/blog/api-wilayah-indonesia) agar Anda tidak memakai tabel yang salah.
