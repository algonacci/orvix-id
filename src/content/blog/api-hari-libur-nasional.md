---
title: API Hari Libur Nasional untuk Kalender Aplikasi
description: Rancang kalender kerja dengan API hari libur nasional. Pelajari cara meminta data per tahun dan membedakannya dari jadwal operasional.
date: 2026-12-15
keyword: api hari libur nasional
cover_query: desk calendar planner notebook
cover: https://images.unsplash.com/photo-1435527173128-983b87201f4d?ixid=M3wyNzE0OTV8MHwxfHNlYXJjaHwxfHxkZXNrJTIwY2FsZW5kYXIlMjBwbGFubmVyJTIwbm90ZWJvb2t8ZW58MXwwfHx8MTc5NzMwNjcxNXww&ixlib=rb-4.1.0
cover_alt: "Open monthly planner on wooden desk"
cover_author: "Eric Rothermel"
cover_author_url: https://unsplash.com/@erothermel?utm_source=omniflow_content_hub&utm_medium=referral
cover_source_url: https://unsplash.com?utm_source=omniflow_content_hub&utm_medium=referral
---

Untuk membuat kalender aplikasi dengan API hari libur nasional, minta daftar hari libur untuk tahun yang dibutuhkan, lalu cocokkan tanggalnya dengan jadwal operasional bisnis. Di API Store Orvix, contoh permintaannya adalah `GET /v1/holidays?year=2026` dengan izin `holidays:read`. Aplikasi Anda tetap perlu menentukan apakah pengguna boleh membuat pesanan pada tanggal tersebut, terutama jika tiap cabang punya jam buka berbeda.

## Mulai dari keputusan yang muncul di layar

Ambil contoh aplikasi pemesanan servis kendaraan. Pelanggan memilih lokasi bengkel, jenis servis, dan tanggal kunjungan. Ketika pelanggan membuka kalender, ia ingin tahu kapan kendaraan bisa diterima. Keterangan hari libur membantu menjelaskan pilihan tanggal, tetapi belum menjawab apakah bengkel tertentu membuka layanan.

Bicarakan dulu dengan tim operasional bagaimana mereka memperlakukan hari libur. Sebuah cabang mungkin membuka layanan terbatas dengan persetujuan kepala bengkel. Cabang lain mungkin tutup untuk pekerjaan tertentu karena teknisinya mengikuti pelatihan. Siapa yang boleh memasukkan pengecualian seperti ini ke dalam sistem?

Pisahkan informasi yang perlu ditampilkan kepada pelanggan dari keputusan yang perlu dibuat aplikasi. Nama hari libur bisa menjadi catatan pada kalender. Ketersediaan slot bergantung pada jadwal lokasi, kapasitas, dan kebijakan pemesanan. Pemisahan ini memudahkan staf menjawab pertanyaan ketika pelanggan melihat tanggal libur yang masih menawarkan pilihan waktu.

## Ambil data untuk tahun yang sedang ditampilkan

Buka [katalog API data Indonesia di Orvix](/api-store) dan pilih National Holidays. Contoh resmi menggunakan metode GET dan parameter tahun. Untuk membaca data hari libur, periksa bahwa kunci proyek mempunyai izin yang sesuai. Siapkan permintaan dari server aplikasi menggunakan mekanisme autentikasi yang dijelaskan di halaman produk.

```text
GET https://api.orvix.id/v1/holidays?year=2026
```

Ganti nilai tahun berdasarkan periode yang dibuka pengguna. Jika kalender menampilkan akhir Desember dan awal Januari pada layar yang sama, siapkan data untuk kedua tahun. Pengujian pada pertengahan tahun saja mudah melewatkan kasus ini. Coba juga arah sebaliknya ketika pengguna berpindah dari Januari ke bulan sebelumnya.

Orvix menjelaskan bahwa respons sukses memakai bagian `data` dan `meta`. Saat terjadi kesalahan, periksa `error.code` dan `error.message`. Sebelum menulis pemetaan untuk setiap entri kalender, lihat respons aktual yang tersedia bagi proyek Anda. Cocokkan nama kolom, bentuk tanggal, dan informasi yang boleh ditampilkan dengan kebutuhan antarmuka.

Simpan contoh respons yang sudah ditinjau sebagai bahan uji internal. Buat pengujian yang memberi tahu pengembang ketika informasi yang diharapkan hilang atau berubah bentuk. Jika aplikasi gagal membaca suatu entri, tim perlu mengetahui entri mana yang bermasalah dan periode mana yang terdampak.

## Gunakan tanggal lokal untuk keputusan di cabang

Untuk jadwal kunjungan, hari yang dipilih pelanggan mengacu pada tanggal di lokasi layanan. Jika aplikasi menyimpan waktu reservasi dalam format yang berbeda, tentukan kapan pengembang mengubahnya menjadi tanggal setempat. Kesalahan di sini dapat menggeser tanda hari libur ke kotak kalender di sebelahnya.

Contoh pengujian yang berguna adalah membuka jadwal cabang dari perangkat dengan pengaturan waktu berbeda. Pilih layanan pada awal hari, simpan pesanan, kemudian buka rincian dari layar staf cabang. Bandingkan tanggal yang dilihat pelanggan dengan tanggal yang dipakai untuk memeriksa jadwal. Lakukan hal yang sama pada pemesanan menjelang pergantian hari.

Untuk memudahkan pemeriksaan, gunakan representasi tanggal yang konsisten pada bagian aplikasi yang mencocokkan kalender. Simpan nama lokasi bersama aturan jadwal yang berlaku. Tunjukkan tanggal dan lokasi dengan jelas di tahap konfirmasi supaya pelanggan bisa mengoreksi pilihan sebelum menyimpan pesanan.

## Tetapkan prioritas aturan saat jadwal bertabrakan

Minta pengelola cabang menulis keputusan untuk kasus ketika hari libur jatuh pada hari operasional rutin. Lalu bahas bagaimana keputusan itu berubah jika cabang menerima pesanan khusus. Tetapkan apakah pengecualian bisa berlaku untuk seluruh lokasi atau hanya untuk satu jenis layanan.

Misalnya, pengelola memilih membuka layanan pengambilan kendaraan saat bengkel tutup untuk servis. Kalender dapat menampilkan keterangan hari libur pada kedua layanan, tetapi hanya menyediakan slot untuk pengambilan. Catat siapa yang menyetujui pengecualian dan sampai tanggal berapa keputusan tersebut berlaku.

Uji juga pesanan yang dibuat sebelum ada perubahan jadwal. Tanyakan apakah staf akan menghubungi pelanggan atau menawarkan jadwal pengganti. Beri staf cara menemukan reservasi yang terdampak sehingga perubahan kalender tidak menghilangkan janji yang sudah dikonfirmasi.

## Bedakan data kosong dari kegagalan memuat kalender

Respons yang berhasil dan tidak berisi hari libur untuk periode tertentu punya arti berbeda dari permintaan yang gagal. Bila keduanya ditampilkan sebagai kalender kosong, pengguna mungkin menganggap semua hari dapat dipesan. Tentukan bersama tim bagaimana aplikasi harus merespons ketika status hari libur belum diketahui.

Salah satu pilihan desain adalah menyimpan salinan data terakhir yang berhasil diambil beserta waktu pembaruannya. Tim operasional bisa menentukan kapan salinan tersebut masih boleh dipakai. Untuk layanan yang membutuhkan konfirmasi manual, tampilkan pilihan mengajukan permintaan jadwal jika status belum pasti. Jelaskan kepada pelanggan kapan mereka akan menerima kepastian.

Sertakan kondisi gagal dalam latihan tim. Coba buka bulan yang belum pernah dimuat, jalankan aplikasi dengan salinan lama, dan uji lagi setelah sambungan pulih. Periksa apakah tanggal yang sudah dipilih pelanggan masih masuk akal sebelum aplikasi menyelesaikan pemesanan.

## Hubungkan data lain hanya jika alurnya memerlukan

Pada contoh bengkel, pengguna mungkin ingin memilih provinsi sebelum melihat daftar cabang. Regional Indonesia di API Store menyediakan data wilayah. Tim tetap perlu memetakan lokasi cabangnya sendiri. Schools Indonesia melayani kebutuhan data sekolah, sedangkan KBLI Indonesia berkaitan dengan klasifikasi lapangan usaha. Masing-masing memiliki izin baca dan tujuan penggunaan tersendiri.

Jika produk Anda juga merangkum pertanyaan pelanggan dengan model bahasa, pisahkan proses itu dari pengambilan data kalender. [Penjelasan AI gateway](/blog/apa-itu-ai-gateway) membahas cara aplikasi mengakses model. Untuk informasi mengenai cakupan layanan data dan kebutuhan integrasi yang belum tercantum di katalog, sampaikan contoh alur Anda melalui [kontak Orvix](/kontak).

Sebelum membuka kalender untuk pelanggan, minta staf memilih satu tanggal libur dan menjelaskan setiap pilihan yang muncul di layar. Mereka seharusnya bisa menunjukkan asal keterangan hari libur, aturan yang membuka atau menutup layanan, serta cara memperbaiki jadwal jika pengelola mengubah keputusan.
