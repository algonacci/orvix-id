---
title: Alternatif OpenRouter di Indonesia, Bayar Pakai QRIS
description: Bandingkan Orvix dan OpenRouter dari cara bayar, mata uang, biaya isi kredit, dan SDK. Ada contoh kode pindah dan cara mengujinya lebih dulu.
date: 2026-12-28
keyword: alternatif openrouter
cover_query: laptop code editor desk
---

Alternatif OpenRouter yang bisa dibayar dengan QRIS adalah gateway lokal seperti Orvix. Formatnya sama-sama kompatibel dengan OpenAI, jadi kode aplikasi Anda umumnya cukup diubah pada base URL, API key, dan ID model. Perbedaan terbesarnya ada di pembayaran. OpenRouter menagih dalam dolar AS lewat kartu atau aset kripto, sedangkan Orvix memakai saldo rupiah dan paket prabayar.

Artikel ini membandingkan keduanya dari sisi yang paling sering menghambat developer di Indonesia, termasuk kapan Anda sebaiknya tetap memakai OpenRouter. Data OpenRouter dibaca dari halaman resminya pada 28 Desember 2026.

## Cara bayar OpenRouter dan kendalanya dari Indonesia

Menurut [FAQ OpenRouter](https://openrouter.ai/docs/faq), kredit bisa dibeli dengan kartu, AliPay, atau USDC. AliPay hanya muncul untuk alamat penagihan di beberapa negara, dan Indonesia tidak termasuk. Artinya, dari Indonesia pilihannya tinggal kartu yang bisa dipakai bertransaksi dalam dolar atau aset kripto.

Tagihannya juga bukan cuma harga token. Untuk pembelian dengan kartu, OpenRouter menambahkan biaya 5,5% dengan minimum US$0,80. Karena ada batas minimum, isi kredit kecil terasa lebih mahal:

| Kredit yang dibeli | Biaya | Total ditagih ke kartu | Biaya dibanding kredit |
|---|---|---|---|
| US$5 | US$0,80 | US$5,80 | 16% |
| US$10 | US$0,80 | US$10,80 | 8% |
| US$50 | US$2,75 | US$52,75 | 5,5% |

Angka itu belum memasukkan kurs dari bank penerbit kartu. [Halaman harga OpenRouter](https://openrouter.ai/pricing) juga menulis bahwa harga belum termasuk pajak, dan PPN atau GST bisa ditambahkan pada invoice bila diwajibkan. Keluhan soal pajak dan kartu untuk transaksi luar negeri juga muncul di forum developer negara lain, misalnya di komunitas developer India di Reddit.

Satu hal lagi yang perlu dicatat sebelum mengisi banyak sekaligus: OpenRouter menyatakan berhak menghanguskan kredit yang tidak terpakai setelah satu tahun, dan pengembalian dana hanya bisa diminta dalam 24 jam sejak transaksi.

## Perbandingan Orvix dan OpenRouter

| Yang dibandingkan | Orvix | OpenRouter |
|---|---|---|
| Cara bayar | QRIS | Kartu kredit atau debit, USDC, AliPay di negara tertentu |
| Mata uang | Rupiah | Dolar AS |
| Pola tagihan | Paket prabayar berisi kuota token, atau kuota harian di AI Plan | Kredit prabayar yang dipotong sesuai tarif tiap model |
| Format API | OpenAI Chat Completions | OpenAI Chat Completions dan Responses |
| Pemilihan model otomatis | `orvix/auto` | `openrouter/auto` |
| Kunci penyedia milik sendiri | Didukung | Didukung, gratis sampai batas pemakaian bulanan |

Katalog Orvix memuat keluarga model seperti GPT, Gemini, DeepSeek, Qwen, GLM, dan Kimi. Susunannya dapat berubah, jadi cocokkan dulu model yang aplikasi Anda pakai dengan [katalog model di platform](https://platform.orvix.id/models).

## Kapan sebaiknya tetap memakai OpenRouter

Pindah tidak selalu menguntungkan. Tetaplah di OpenRouter jika salah satu kondisi ini cocok dengan Anda:

- Aplikasi bergantung pada model tertentu yang belum ada di katalog Orvix.
- Kode Anda memakai Responses API atau pengaturan rute khusus milik OpenRouter.
- Perusahaan sudah punya kartu untuk transaksi dolar, dan tim keuangan tidak kesulitan mencatatnya.

Bagaimana dengan model gratis? OpenRouter menyediakannya dengan batas 20 permintaan per menit dan 50 per hari, yang naik menjadi 1.000 per hari setelah akun membeli minimal US$10 kredit. Batas itu cukup untuk mencoba ide. Untuk fitur yang dipakai pelanggan, siapkan jalur berbayar, karena layanan yang ditopang kuota gratis bisa mengubah batasnya atau berhenti.

## Paket prabayar untuk proyek kecil

Orvix menjual kuota dalam paket. Token Plan paling kecil bernama Ember, seharga Rp15.000 untuk 5 juta token dengan masa berlaku 7 hari. Paket yang lebih besar punya pilihan tanpa kedaluwarsa dengan kuota lebih sedikit pada harga yang sama. Pemakaian mengikuti tarif tiap model, jadi 5 juta token tidak berarti jumlah pertanyaan yang sama di semua model.

Kalau Anda memakai AI hampir setiap hari, [AI Plan](/ai-plan) memberi kuota harian dengan batas pemakaian wajar. Untuk coding agent, ada [Coding Plan](/coding) dengan endpoint tersendiri. Semua harga dan masa berlaku terbaru ada di [halaman harga](/harga).

## Pindah dari OpenRouter dengan mengubah tiga nilai

Buat API key di platform Orvix dan simpan sebagai `ORVIX_API_KEY`. Lalu ganti base URL dan ID model pada kode yang sudah memakai SDK OpenAI:

```javascript
import OpenAI from "openai";

const client = new OpenAI({
  // sebelumnya: https://openrouter.ai/api/v1
  baseURL: "https://api.orvix.id/v1",
  apiKey: process.env.ORVIX_API_KEY,
});

const response = await client.chat.completions.create({
  model: "orvix/auto",
  messages: [{ role: "user", content: "Sebutkan tiga kota di Jawa Timur." }],
});

console.log(response.model);
console.log(response.choices[0].message.content);
```

Model yang dikelola Orvix memakai awalan `orvix/`. Dengan `orvix/auto`, gateway memilih model berdasarkan permintaan Anda, lalu menuliskan nama model yang dipakai di `response.model`. Tarif mengikuti model tersebut. Setelah tahu model mana yang cocok, tulis ID-nya langsung supaya biaya lebih mudah diperkirakan.

## Uji dulu sebelum memindahkan semua trafik

Ambil 20 sampai 30 permintaan nyata dari aplikasi Anda, hapus data pribadinya, lalu kirim ke kedua gateway. Untuk setiap permintaan, catat tiga hal: apakah jawabannya bisa dipakai, berapa lama sampai selesai, dan berapa token yang terpakai.

Hitung biaya per tugas selesai dengan membagi total pengeluaran dengan jumlah jawaban yang lolos. Di sisi OpenRouter, masukkan biaya isi kredit, pajak, dan kurs yang benar-benar muncul di tagihan kartu. Di sisi Orvix, masukkan juga sisa kuota yang hangus kalau Anda memilih paket berjangka. Dua angka ini lebih berguna daripada membandingkan harga per sejuta token.

Periksa lagi fitur yang bergantung pada model, seperti pemanggilan alat, streaming, dan keluaran JSON. Kalau semuanya lolos, pindahkan satu fitur lebih dulu dan simpan konfigurasi lama agar Anda bisa kembali tanpa mengubah kode.

## Pertanyaan yang sering muncul

### Apakah bisa isi saldo OpenRouter dengan QRIS?

OpenRouter tidak mencantumkan QRIS sebagai metode pembayaran. Jasa titip bayar memang ada, tetapi Anda perlu memercayakan akun kepada orang lain, dan bukti transaksinya biasanya bukan atas nama Anda. Kalau QRIS adalah satu-satunya pilihan Anda, gateway yang menerima rupiah lebih aman untuk pembukuan. Langkahnya ada di [cara bayar API AI pakai QRIS](/blog/bayar-api-ai-pakai-qris).

### Apakah Orvix lebih murah?

Tergantung model dan pola pemakaian. Orvix menghilangkan urusan kartu dan kurs, tetapi biaya per tugas tetap perlu Anda uji dengan cara di atas.

### Apakah saya masih bisa memakai API key dari penyedia model?

Bisa. Orvix mendukung BYOK. Tambahkan kunci Anda di platform, lalu pakai ID asli model tanpa awalan `orvix/`. Penjelasan cara kerja gateway ada di halaman [AI Gateway Orvix](/ai-gateway).
