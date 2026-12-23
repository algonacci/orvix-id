---
title: "Error 429 di API AI: Penyebab dan Cara Retry"
description: Bedakan 429 karena laju permintaan dan 429 karena kuota habis, lalu pasang retry dengan Retry-After, jeda acak, dan batas waktu.
date: 2026-12-24
keyword: error 429 API AI
cover_query: "highway traffic jam night"
cover: https://images.unsplash.com/photo-1611147533125-9ca445f32036?ixid=M3wyNzE0OTV8MHwxfHNlYXJjaHwyfHxoaWdod2F5JTIwdHJhZmZpYyUyMGphbSUyMG5pZ2h0fGVufDF8MHx8fDE3OTgwNTI1NTZ8MA&ixlib=rb-4.1.0
cover_alt: "Antrean mobil memenuhi jalan raya pada malam hari"
cover_author: "Minku Kang"
cover_author_url: https://unsplash.com/@minkus?utm_source=omniflow_content_hub&utm_medium=referral
cover_source_url: https://unsplash.com?utm_source=omniflow_content_hub&utm_medium=referral
---

Error 429 di API AI berarti server menolak permintaan karena sebuah batas sudah tercapai. Jika batasnya jumlah permintaan per menit, tunggu sebentar lalu coba lagi. Jika kuota atau batas belanja yang habis, percobaan ulang akan terus gagal sampai Anda mengubah batas atau mengisi saldo.

Baca isi respons sebelum memasang retry. Kode statusnya sama, tetapi tindakan yang dibutuhkan berbeda.

## Dua jenis 429 yang perlu dipisahkan

[RFC 6585](https://www.rfc-editor.org/rfc/rfc6585) mendefinisikan 429 sebagai terlalu banyak permintaan dalam kurun waktu tertentu. Penyedia AI memperluas pemakaiannya untuk batas biaya dan kuota.

| Penyebab | Contoh tanda di respons | Tindakan |
| --- | --- | --- |
| Laju permintaan atau token | `rate limit ... per minute exceeded` | Tunggu, lalu ulangi |
| Permintaan melonjak mendadak | `slow_down` di OpenAI | Turunkan laju, naikkan bertahap |
| Kuota atau saldo habis | `insufficient_quota`, `credit_balance_exhausted` | Hentikan, periksa tagihan |
| Batas belanja tercapai | `project_spend_limit_exceeded`, `monthly spend limit` | Hentikan, tinjau batasnya |

[Panduan error OpenAI](https://developers.openai.com/api/docs/guides/error-codes) menyarankan pemeriksaan `error.code` untuk membedakan penyebabnya. [Dokumentasi Claude](https://platform.claude.com/docs/en/api/errors) juga menyebut 429 akibat batas belanja bulanan yang tidak disertai header `retry-after` dan akan terus gagal bila diulang.

Di [AI Gateway Orvix](/ai-gateway), laju permintaan dan batas belanja bulanan sama-sama menghasilkan 429 dengan tipe `rate_limit_error`. Pembedanya ada pada `message`, seperti tercantum dalam [dokumentasi batas penggunaan](https://docs.orvix.id/id/rate-limits):

```json
{
  "error": {
    "message": "monthly spend limit of $100.00 reached ($100.05 used this month)",
    "type": "rate_limit_error"
  }
}
```

Saldo yang habis memakai status lain, yaitu 402 dengan tipe `insufficient_credits`. Kode Anda perlu menangani keduanya.

## Berapa lama harus menunggu?

Pakai header `Retry-After` jika ada. Menurut [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110), nilainya bisa berupa jumlah detik seperti `20` atau tanggal HTTP lengkap. Kode yang hanya membaca angka akan salah menangani bentuk kedua.

Tanpa header itu, gunakan jeda yang makin panjang dan tambahkan unsur acak. Dengan jeda dasar 0,5 detik yang berlipat dua dan dipotong secara acak sampai setengahnya, jadwalnya menjadi:

| Sebelum percobaan | Batas atas | Rentang setelah diacak |
| --- | --- | --- |
| Ke-2 | 0,5 detik | 0,25 sampai 0,5 detik |
| Ke-3 | 1 detik | 0,5 sampai 1 detik |
| Ke-4 | 2 detik | 1 sampai 2 detik |

Total jedanya paling lama 3,5 detik. Angka ini cocok untuk lonjakan singkat, tetapi terlalu pendek jika jendela batasnya satu menit dan kuota menit itu sudah habis. Untuk pekerjaan latar belakang, pakai jeda dasar yang lebih panjang atau antrean.

Unsur acak mencegah semua pekerja mengirim ulang pada saat yang sama. Tanpa itu, 50 proses yang ditolak bersamaan akan kembali bersamaan pula dan memicu 429 berikutnya.

## Kode retry yang berhenti pada waktunya

Fungsi JavaScript berikut membedakan 429 sementara dari 429 kuota. Ia membaca kedua bentuk `Retry-After`, membatasi jumlah percobaan, dan berhenti jika waktu tunggu melewati tenggat.

```js
const PERMANEN = [
  "insufficient_quota",
  "credit_balance_exhausted",
  "spend_limit_exceeded",
  "usage_limit_exceeded",
  "monthly spend limit",
];

function bisaDicobaLagi(status, isi) {
  if ([408, 500, 502, 503, 504].includes(status)) return true;
  if (status !== 429) return false;
  const teks = isi.toLowerCase();
  return !PERMANEN.some((tanda) => teks.includes(tanda));
}

function jedaDariServer(nilai) {
  if (!nilai) return null;
  const detik = Number(nilai);
  const ms = Number.isFinite(detik) ? detik * 1000 : Date.parse(nilai) - Date.now();
  return Number.isFinite(ms) ? Math.max(0, ms) : null;
}

async function kirimDenganRetry(url, opsi, { maksCoba = 4, batasMs = 30_000 } = {}) {
  const tenggat = Date.now() + batasMs;

  for (let coba = 1; ; coba++) {
    const respons = await fetch(url, {
      ...opsi,
      signal: AbortSignal.timeout(Math.max(1, tenggat - Date.now())),
    });
    if (respons.ok) return respons;

    const isi = await respons.text();
    const gagal = new Error(`HTTP ${respons.status}: ${isi.slice(0, 200)}`);
    if (!bisaDicobaLagi(respons.status, isi) || coba >= maksCoba) throw gagal;

    const mundur = Math.min(8000, 500 * 2 ** (coba - 1));
    const jeda =
      jedaDariServer(respons.headers.get("retry-after")) ??
      mundur * (0.5 + Math.random() / 2);
    if (Date.now() + jeda >= tenggat) throw gagal;
    await new Promise((selesai) => setTimeout(selesai, jeda));
  }
}
```

Pemanggilannya sama dengan `fetch` biasa:

```js
const respons = await kirimDenganRetry("https://api.orvix.id/v1/chat/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.ORVIX_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "orvix/auto",
    messages: [{ role: "user", content: "Ringkas dalam satu kalimat: ..." }],
  }),
});
console.log(await respons.json());
```

Putusnya koneksi dan waktu habis sengaja diteruskan sebagai kesalahan. Pada kedua keadaan itu, server mungkin sudah memproses permintaan dan menghitung biayanya. Putuskan di tingkat aplikasi apakah permintaan aman dikirim lagi.

## Uji tanpa menghabiskan kuota

Jangan memancing 429 dengan membanjiri API sungguhan. Buat server tiruan yang menolak dua permintaan pertama, lalu arahkan fungsi tadi ke sana.

```js
import http from "node:http";

let hitung = 0;
const server = http.createServer((req, res) => {
  hitung++;
  res.writeHead(hitung < 3 ? 429 : 200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ percobaan: hitung }));
});

server.listen(8099, async () => {
  const respons = await kirimDenganRetry("http://127.0.0.1:8099", { method: "POST" });
  console.log(await respons.json()); // { percobaan: 3 }
  server.close();
});
```

Ubah isi respons 429 menjadi pesan `monthly spend limit of $100.00 reached`, lalu jalankan lagi. Kali ini fungsi harus berhenti setelah satu permintaan. Tambahkan pula header `Retry-After: 60`. Karena melewati tenggat 30 detik, fungsi harus langsung mengembalikan kesalahan.

## Periksa retry bawaan SDK

SDK resmi sering sudah mencoba ulang sendiri. [SDK Python OpenAI](https://github.com/openai/openai-python) mengulang sampai dua kali untuk 429, dan pengaturannya bernama `max_retries`. [SDK Node.js](https://github.com/openai/openai-node) memakai `maxRetries` dengan nilai bawaan yang sama.

Jika Anda membungkus SDK dengan empat percobaan sendiri, satu tugas bisa menghasilkan 4 × 3 = 12 permintaan. Pilih satu tempat untuk mengatur retry. Saat memakai fungsi buatan sendiri di atas SDK, isi `max_retries=0` atau `maxRetries: 0`.

## Mengurangi 429 sejak awal

Retry hanya membantu pada lonjakan pendek. Jika 429 muncul sepanjang hari, laju permintaan Anda memang melebihi batas.

- Hitung kebutuhan per menit. Dengan batas 60 permintaan per menit, 300 dokumen membutuhkan sedikitnya lima menit.
- Batasi jumlah permintaan yang berjalan bersamaan. Sepuluh pekerja yang masing-masing selesai dalam 5 detik menghasilkan sekitar 120 permintaan per menit.
- Pisahkan API key untuk pekerjaan latar belakang dan fitur yang ditunggu pengguna, jika batas berlaku per key.
- Simpan hasil untuk masukan yang sama, misalnya ringkasan dokumen yang tidak berubah.
- Catat status, `type`, dan `message` setiap kegagalan tanpa menyimpan isi prompt yang sensitif.

Hitung juga waktu tunggu retry sebagai bagian dari waktu respons. Panduan [mengukur waktu respons API AI](/blog/mengukur-waktu-respons-api-ai) menjelaskan pencatatan yang memisahkan permintaan lancar dari permintaan yang diulang.

Perpindahan ke provider lain adalah mekanisme berbeda. Gateway dapat memindahkan rute saat provider gagal, tetapi batas pada API key Anda tetap berlaku. Untuk 429 dari gateway, sesuaikan laju permintaan atau batas key tersebut.
