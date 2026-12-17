---
title: Cara Memeriksa Hasil Ekstraksi CV ke JSON
description: Uji CV dua kolom, gelar yang tidak tercantum, dan PDF hasil pindai sebelum data masuk ke formulir rekrutmen.
date: 2026-12-17
keyword: ekstraksi CV ke JSON
cover_query: "design portfolio printed pages desk"
cover: https://images.unsplash.com/photo-1490013616775-3ca8865fb129?ixid=M3wyNzE0OTV8MHwxfHNlYXJjaHwxfHxkZXNpZ24lMjBwb3J0Zm9saW8lMjBwcmludGVkJTIwcGFnZXMlMjBkZXNrfGVufDF8MHx8fDE3OTczNTE0NTF8MA&ixlib=rb-4.1.0
cover_alt: "Halaman portofolio cetak dengan foto dan keterangan karya"
cover_author: "Water Journal"
cover_author_url: https://unsplash.com/@waterjournal?utm_source=omniflow_content_hub&utm_medium=referral
cover_source_url: https://unsplash.com?utm_source=omniflow_content_hub&utm_medium=referral
---

Untuk memeriksa hasil ekstraksi CV ke JSON, cocokkan teks sumber dengan setiap bagian respons, uji hubungan antarbidang, lalu periksa apa yang terjadi ketika informasi tidak tersedia. Mulai dengan berkas fiktif agar hasil yang benar bisa ditentukan sejak awal.

Formulir rekrutmen bisa menampilkan semua kolom dengan rapi sambil memasangkan jabatan dengan perusahaan yang salah. Saat menguji ekstraksi CV ke JSON, periksa hubungan antarbagian data selain memastikan JSON dapat dibaca aplikasi.

## Siapkan satu isi CV dalam dua tata letak

Buat CV fiktif dengan dua pengalaman kerja. Di perusahaan pertama kandidat bekerja sebagai analis, lalu menjadi koordinator di perusahaan kedua. Tambahkan satu institusi pendidikan tanpa keterangan gelar. Simpan dokumen sebagai PDF satu kolom, kemudian susun isi yang sama menjadi dua kolom.

Kirim kedua versi melalui [CV Extractor](/api-store/cv-extractor). Bandingkan teks yang terbaca di `data.text` dengan objek terstruktur di `data.cv`. Jika urutan tulisan pada PDF dua kolom bercampur, Anda punya petunjuk untuk memeriksa tahap pembacaan dokumen.

Di aplikasi Anda, pisahkan tiga tahap pemeriksaan. Pertama, apakah server berhasil membaca PDF? Kedua, apakah informasi yang dibaca disusun ke bidang yang tepat? Ketiga, apakah formulir mempertahankan arti data tersebut ketika pengguna menyimpannya?

Pemisahan ini membantu saat tim menerima laporan bahwa gelar pendidikan hilang. Jika gelar tidak muncul pada teks yang terbaca, periksa dokumen dan lapisan teksnya. Jika gelar ada di teks tetapi hilang dari objek pendidikan, simpan contoh fiktif yang memicu kesalahan tersebut untuk diuji lagi. Jika respons sudah benar, periksa pemetaan nama kolom di formulir.

## Periksa pasangan nilai

Berikut contoh sebagian data acuan untuk dokumen fiktif tersebut. Nama perusahaan hanya dipakai sebagai penanda dalam pengujian.

```json
{
  "experience": [
    { "company": "Contoh A", "title": "Analis" },
    { "company": "Contoh B", "title": "Koordinator" }
  ],
  "education": [
    { "institution": "Kampus Contoh", "degree": null }
  ]
}
```

Cari tiap pasangan perusahaan dan jabatan dalam entri yang sama. Pemeriksaan yang hanya mencari kata “Analis” dan “Contoh A” di seluruh respons masih bisa lolos ketika jabatannya tertukar. Jika produk Anda mengizinkan urutan pengalaman berbeda, cocokkan pasangan tanpa bergantung pada posisi dalam daftar.

Biarkan gelar kosong ketika dokumen tidak mencantumkannya. Pada formulir, bedakan kolom yang menunggu konfirmasi dari kolom yang sudah diisi kandidat.

## Buat pemeriksaan yang menangkap jabatan tertukar

Gunakan pasangan yang diharapkan tadi untuk membuat tes kecil. Fungsi ini menerima hasil dari satu contoh CV dan mengembalikan daftar pasangan yang belum ditemukan. Sesuaikan penanda perusahaan jika Anda mengubah dokumen uji.

```js
function cekPengalaman(cv) {
  const acuan = [
    ["Contoh A", "Analis"],
    ["Contoh B", "Koordinator"],
  ];
  const entri = cv.experience ?? [];
  return acuan.filter(([perusahaan, jabatan]) =>
    !entri.some(item =>
      item.company === perusahaan &&
      item.title === jabatan
    )
  );
}
```

Jalankan fungsi dengan objek `data.cv`. Pada contoh yang benar, hasilnya berupa daftar kosong. Sekarang tukar kedua jabatan dalam salinan respons. Kedua pasangan acuan harus muncul dalam daftar kesalahan. Jika Anda hanya membalik urutan entri tanpa mengubah isinya, tes seharusnya tetap lolos.

Ada batasnya. Fungsi ini masih akan lolos jika hasil ekstraksi memuat satu entri tambahan yang keliru. Untuk berkas contoh yang diketahui memiliki tepat dua pengalaman kerja, periksa juga jumlah entri. Tambahkan contoh kedua ketika satu perusahaan memiliki dua jabatan berurutan. Sistem yang menyimpan perusahaan sebagai kunci tunggal berisiko menimpa salah satu jabatan saat mengimpor.

## Bagaimana mencocokkan lokasi dengan data wilayah Indonesia?

Kolom lokasi di CV bisa sesingkat “Bandung”. Bila formulir Anda membutuhkan kabupaten atau kota, nama itu belum cukup untuk membedakan Kota Bandung dari Kabupaten Bandung. Pertahankan tulisan asli pada pratinjau dan minta pengguna mengonfirmasi wilayah yang dimaksud.

Developer yang membutuhkan daftar pilihan dapat memakai [API data wilayah Indonesia](/api-store/regional-indonesia) dari Orvix. Dalam contoh formulir ini, pemanggilan API wilayah dilakukan oleh aplikasi setelah ekstraksi CV selesai. Anda dapat menggunakannya secara terpisah ketika pengguna melengkapi lokasi.

1. Ambil daftar provinsi lewat `GET /v1/regions/provinces` di server aplikasi. Tampilkan nama provinsi dan simpan ID pilihan pengguna.
2. Gunakan ID provinsi untuk menampilkan pilihan kabupaten dan kota. Tampilkan jenis wilayah agar dua nama yang mirip mudah dibedakan.
3. Minta kecamatan atau kelurahan hanya jika alur kerja memang memerlukan informasi tersebut. Jika provinsi berubah, kosongkan pilihan turunannya sebelum memuat daftar baru.

Uji juga perubahan pilihan yang cepat. Misalnya, pengguna memilih satu provinsi, kemudian beralih sebelum daftar kota pertama selesai dimuat. Jika jawaban lama datang belakangan, antarmuka bisa menampilkan daftar kota dari provinsi yang salah. Cocokkan ID induk permintaan dengan pilihan aktif sebelum memperbarui layar.

Simpan hasil konfirmasi di kolom terpisah dari teks asal. Dengan begitu, ketika pengguna mengubah domisili, aplikasi masih bisa menjelaskan informasi yang dahulu dibaca dari dokumen. Untuk pola lain yang memadukan data referensi dengan masukan pengguna, lihat [contoh pemakaian API hari libur nasional](/blog/api-hari-libur-nasional) pada kalender aplikasi.

Ada kasus lain yang perlu Anda bedakan. CV sering memuat kota tempat tinggal, lokasi kampus, dan alamat kantor sebelumnya dalam satu halaman. Coba tulis ketiganya di kota berbeda pada contoh Anda. Periksa apakah formulir domisili mengambil lokasi dari bagian profil. Jika CV hanya mencantumkan kota tempat bekerja, biarkan pengguna melengkapi domisili sendiri. Mencocokkan kode wilayah yang valid tidak akan memperbaiki kesalahan pemilihan jenis alamat.

Untuk memeriksa hasil uji, simpan tangkapan formulir fiktif sebelum dan sesudah memilih wilayah. Pastikan koreksi nama kota tidak mengubah lokasi yang tersimpan di riwayat kerja maupun pendidikan.

## Uji alur ketika PDF hanya berisi gambar

Coba salinan hasil pindai tanpa lapisan teks. Saat API mengembalikan `422 empty_pdf_text`, beri pengguna pilihan mengunggah PDF dengan teks yang bisa diseleksi atau mengisi formulir secara manual. Pertahankan isian lain yang sudah mereka lengkapi.

Sebelum menyimpan hasil, tampilkan pratinjau yang bisa dikoreksi. Beri perhatian khusus pada riwayat kerja dan kontak. Ekstraksi membantu mengisi formulir, sedangkan kebenaran isi dokumen tetap memerlukan pemeriksaan tersendiri.

## Apa yang perlu diuji setelah formulir disimpan?

Buka kembali data contoh dari penyimpanan aplikasi. Periksa apakah gelar kosong berubah menjadi tulisan “null”, apakah dua jabatan di perusahaan yang sama masih tersimpan, dan apakah pilihan kota sesuai dengan konfirmasi terakhir. Kesalahan pada tahap ini mudah terlewat jika pengujian berhenti begitu pratinjau muncul.

Simulasikan juga situasi ketika pengguna mengoreksi jabatan sementara pemrosesan ulang masih berjalan. Tentukan kapan aplikasi boleh mengganti isian otomatis dan kapan harus meminta persetujuan untuk menimpa koreksi manual. Tampilkan usulan baru di samping nilai yang sudah diperbaiki agar pengguna bisa memilih tanpa mengetik ulang.

Kumpulkan berkas uji satu kolom, dua kolom, dan hasil pindai bersama hasil yang diharapkan. Jalankan kembali ketiganya saat mengubah pembaca respons atau komponen formulir. Catat tahap pertama yang menunjukkan perbedaan. Informasi itu memberi pengembang titik awal yang jauh lebih jelas daripada satu laporan umum bahwa impor CV gagal.
