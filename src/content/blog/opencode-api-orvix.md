---
title: OpenCode API Orvix dan Cara Memilih Model Coding
description: Atur plugin OpenCode, periksa endpoint Coding Plan, dan pilih model Orvix yang tepat saat kuota tersedia tetapi permintaan gagal.
date: 2026-12-15
keyword: opencode api
cover_query: terminal programming code dark laptop
cover: https://images.unsplash.com/photo-1572509018340-1fc13b5df491?ixid=M3wyNzE0OTV8MHwxfHNlYXJjaHwxfHx0ZXJtaW5hbCUyMHByb2dyYW1taW5nJTIwY29kZSUyMGRhcmslMjBsYXB0b3B8ZW58MXwwfHx8MTc5NzMwNjcxNnww&ixlib=rb-4.1.0
cover_alt: "Folded laptop"
cover_author: "Agung Raharja"
cover_author_url: https://unsplash.com/@agungraharja?utm_source=omniflow_content_hub&utm_medium=referral
cover_source_url: https://unsplash.com?utm_source=omniflow_content_hub&utm_medium=referral
---

Untuk menghubungkan OpenCode ke API Orvix melalui Coding Plan, pasang plugin `@orvix-id/opencode`, sediakan kunci dengan izin `coding:invoke`, lalu pilih model dari penyedia Orvix Coding di dalam OpenCode. Plugin menggunakan alamat dasar `https://api.orvix.id/coding/v1`. Jika Anda sudah membeli paket tetapi aplikasi masih meminta saldo API umum, periksa penyedia yang aktif sebelum mengisi saldo lagi.

## Cocokkan jenis akses dengan pekerjaan yang ingin dilakukan

Pencarian “OpenCode API” sering membawa Anda ke contoh konfigurasi untuk layanan yang berbeda. Ada pengembang yang ingin memakai kuota Coding Plan di editor. Ada pula yang ingin menguji API umum dari proyek aplikasi yang kebetulan sedang dibuka di OpenCode. Keduanya bisa berlangsung di komputer yang sama, dengan pengaturan dan sumber pemakaian yang berbeda.

Mulailah dengan menulis tujuan sesi. Jika Anda ingin meminta bantuan agen untuk membaca struktur proyek, membuat perubahan, dan memeriksa hasilnya dengan kuota coding, ikuti [panduan produk Coding Plan Orvix](/coding). Jika Anda sedang menulis fitur percakapan untuk pengguna aplikasi, lihat [contoh integrasi AI Gateway](/ai-gateway) dan simpan pengaturan aplikasi secara terpisah.

Alamat API umum berakhir dengan `/v1` langsung setelah nama host. Alamat untuk klien Coding Plan yang kompatibel dengan OpenAI memiliki tambahan segmen `/coding`. Perbedaan pendek ini menentukan jalur permintaan. Anda dapat membandingkan kedua alamat beserta jenis kuotanya pada [dokumentasi resmi Coding Plan](https://docs.orvix.id/coding-plan).

## Periksa versi OpenCode dan paket yang aktif

Lihat versi OpenCode yang digunakan pada komputer tempat Anda bekerja. Petunjuk pemasangan plugin untuk seri 2.x memakai perintah dari terminal. Dokumentasi Orvix juga menjelaskan cara menambahkan plugin melalui konfigurasi untuk seri 1.x. Pilih petunjuk yang sesuai dengan versi Anda agar plugin tidak didaftarkan dua kali.

Buka halaman Coding di platform Orvix dari tautan di halaman produk. Periksa bahwa paket tersedia pada akun yang akan Anda pakai. Bila Anda pernah bereksperimen dengan API umum, ada kemungkinan konfigurasi lama masih memuat penyedia lain dengan nama model serupa. Catat nama penyedia lama agar Anda bisa membedakannya saat memilih model nanti.

Periksa pula lokasi OpenCode berjalan. Anda mungkin membuka folder proyek melalui terminal di laptop, tetapi menjalankan agen di lingkungan pengembangan terpisah. Pengaturan yang perlu Anda periksa adalah pengaturan yang dibaca oleh proses agen saat dimulai. Ini penting ketika percobaan di terminal berhasil sementara sesi dari editor tidak melihat konfigurasi yang sama.

## Pasang plugin dan siapkan akses untuk sesi baru

Untuk OpenCode 2.x, jalankan perintah pemasangan yang tercantum di halaman Orvix.

```sh
opencode plugin add @orvix-id/opencode
```

Pada halaman pengelolaan kunci di platform, buat kunci yang memiliki izin Orvix Coding. Nama izin yang perlu dicocokkan adalah `coding:invoke`. Kunci yang hanya mempunyai izin untuk API umum tidak mencakup akses coding. Gunakan pengelola rahasia yang sudah dipakai tim untuk menyediakan nilai `ORVIX_CODING_API_KEY` kepada proses OpenCode.

Tutup sesi yang berjalan sebelum perubahan tersebut dan buka kembali OpenCode dari lingkungan yang sudah Anda siapkan. Langkah ini memberi proses baru kesempatan membaca konfigurasi dan memuat plugin. Bila Anda memakai beberapa profil terminal, catat profil yang dipakai saat uji pertama berhasil. Rekan satu tim bisa mengikuti urutan yang sama dengan akses mereka sendiri.

Plugin menangani alamat layanan, membaca daftar model dari paket, dan mengirim identitas sesi untuk membantu penggunaan kembali cache percakapan. Mulailah dari konfigurasi plugin yang didokumentasikan. Menambahkan alamat layanan secara manual di beberapa tempat sekaligus membuat Anda sulit menelusuri pengaturan mana yang sebenarnya digunakan.

## Pilih model berdasarkan nama penyedia

Buka pemilih model di OpenCode dan cari kelompok Orvix Coding. Dalam dokumentasi, pilihan untuk jalur ini memakai awalan `orvix-coding/`. Gunakan nama lengkap yang tersedia di sesi Anda. Daftar model bisa berubah, sehingga menyalin nama dari tangkapan layar lama berisiko membawa Anda ke pilihan yang sudah tidak tersedia.

Bila Anda melihat model dengan nama yang sama di kelompok lain, periksa awalan penyedianya. Catat pasangan penyedia dan nama model ketika melaporkan hasil ke tim. Nama model saja belum menjelaskan apakah permintaan menggunakan layanan coding atau jalur umum.

Mulai percakapan baru di proyek contoh yang isinya sudah Anda pahami. Minta agen membaca satu fungsi dan menjelaskan jenis masukan serta keluarannya tanpa mengubah berkas. Lanjutkan dengan pertanyaan tentang satu kondisi batas dalam fungsi yang sama. Periksa apakah respons sesuai dengan kode dan apakah sesi dapat meneruskan pembahasan.

Untuk percobaan berikutnya, minta saran kasus uji untuk kondisi tersebut. Tinjau perubahan sebelum menerapkannya dan jalankan pengujian yang sudah tersedia di proyek. Pisahkan penilaian atas mutu jawaban dari keberhasilan koneksi. Anda bisa menerima respons yang lancar tetapi tetap perlu memperbaiki usulan kode.

## Telusuri kegagalan dari pesan yang muncul

**Kuota coding masih ada tetapi muncul pesan kekurangan kredit.** Periksa kembali kelompok penyedia pada sesi yang gagal. Dokumentasi Orvix menyebut permintaan ke API umum menggunakan sumber pembayaran berbeda. Jika penyedianya sudah sesuai, periksa apakah ada pengaturan manual lama yang masih mengarahkan klien ke alamat umum.

**Pesan menyebut izin coding.** Buka pengaturan kunci di platform dan cocokkan izin dengan yang diperlukan Coding Plan. Periksa apakah proses agen membaca kunci yang Anda maksud. Setelah mengubah pengaturan, mulai ulang sesi dan ulangi permintaan sederhana yang sama agar Anda dapat menilai apakah masalahnya sudah selesai.

**Pilihan model belum muncul.** Cocokkan versi OpenCode dengan cara instalasi, pastikan plugin tersedia pada lingkungan tempat agen berjalan, lalu periksa lagi status paket. Simpan versi aplikasi dan pesan yang muncul saat memuat penyedia. Gunakan [kontak Orvix](/kontak) bila informasi pada akun dan hasil di agen masih berbeda.

## Catatan singkat untuk rekan satu tim

Tuliskan versi OpenCode yang berhasil diuji, cara memasang plugin, nama variabel yang dibutuhkan, serta penyedia yang dipilih. Sertakan contoh tugas baca kode yang bisa diulangi di proyek latihan. Tinggalkan nilai kunci dan isi proyek privat di luar panduan bersama.

Jika tim juga memakai layanan umum, tambahkan tautan ke [cara kerja AI gateway](/blog/apa-itu-ai-gateway) di bagian konfigurasi aplikasi. Dengan pemisahan ini, orang yang menangani permintaan dari aplikasi dapat menelusuri proyek API, sementara pengembang yang mengalami masalah di editor bisa langsung memeriksa sesi Coding Plan.
