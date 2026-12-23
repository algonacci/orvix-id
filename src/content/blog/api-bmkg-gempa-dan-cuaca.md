---
title: "API BMKG: Ambil Data Gempa dan Prakiraan Cuaca"
description: Alamat API BMKG berubah pada Desember 2026. Ini endpoint terbarunya, bentuk JSON, contoh kode dengan cache, dan kewajiban atribusi.
date: 2026-12-24
keyword: API BMKG
cover_query: "storm clouds over coast"
cover: https://images.unsplash.com/photo-1608483558735-582a70c43360?ixid=M3wyNzE0OTV8MHwxfHNlYXJjaHwxfHxzdG9ybSUyMGNsb3VkcyUyMG92ZXIlMjBjb2FzdHxlbnwxfDB8fHwxNzk4MDUyNTUxfDA&ixlib=rb-4.1.0
cover_alt: "Awan badai dengan kilat di atas laut"
cover_author: "Racim Amr"
cover_author_url: https://unsplash.com/@therealracim?utm_source=omniflow_content_hub&utm_medium=referral
cover_source_url: https://unsplash.com?utm_source=omniflow_content_hub&utm_medium=referral
---

API BMKG bisa dipanggil tanpa API key. Data gempa terbaru ada di `https://www.bmkg.go.id/publik/gempa`, sedangkan prakiraan cuaca ada di `https://www.bmkg.go.id/publik/cuaca/{adm4}` dengan kode desa atau kelurahan. Keduanya mengembalikan JSON.

Alamat tersebut masih baru. BMKG mengganti URL dalam contoh resminya pada 11 Desember 2026, sehingga banyak tutorial dan pustaka masih memakai `data.bmkg.go.id` atau `api.bmkg.go.id`. Jika proyek Anda menyalin kode lama, periksa tabel berikut.

## Alamat lama dan penggantinya

Daftar alamat baru berasal dari repositori resmi BMKG untuk [data gempa bumi](https://github.com/infoBMKG/data-gempabumi) dan [data cuaca](https://github.com/infoBMKG/data-cuaca). Kami memeriksa alamat lamanya pada 24 Desember 2026.

Semua alamat baru berawalan `https://www.bmkg.go.id/publik/`.

| Data | Berkas pada alamat lama | Alamat baru setelah `publik/` |
| --- | --- | --- |
| Gempa terbaru | `autogempa.json` | `gempa` |
| 15 gempa M 5,0 ke atas | `gempaterkini.json` | `gempa/m5` |
| 15 gempa dirasakan | `gempadirasakan.json` | `gempa/dirasakan` |
| Prakiraan cuaca | `prakiraan-cuaca?adm4=` | `cuaca/{adm4}` |

Pada tanggal tersebut, keempat alamat lama masih mengalihkan permintaan ke alamat baru dengan status 301. Aplikasi yang memakai `fetch` tetap berjalan karena pengalihan diikuti secara otomatis. Perintah `curl` tanpa opsi `-L` dan beberapa klien HTTP hanya menerima halaman HTML berisi pesan pengalihan, lalu gagal saat mengurai JSON.

Ganti alamatnya sekarang. BMKG tidak menyebut sampai kapan pengalihan itu dipertahankan dalam kedua repositori tersebut.

## Mencoba dari terminal

```bash
curl https://www.bmkg.go.id/publik/gempa
curl https://www.bmkg.go.id/publik/cuaca/31.71.01.1001
```

Perintah kedua mengambil prakiraan untuk Kelurahan Gambir, Jakarta Pusat. Kode `31.71.01.1001` mengikuti daftar Kemendagri dengan titik pemisah. Jika hasilnya 404, periksa kodenya terlebih dahulu. Tabel wilayah yang memakai [kode BPS](/blog/api-wilayah-indonesia) akan menghasilkan lokasi yang salah atau tidak ditemukan.

Bila Anda menerima status 403, lihat header `User-Agent`. Dalam pengujian kami, permintaan dengan nilai `Mozilla/5.0` saja ditolak, sementara nilai bawaan `curl` dan `fetch` di Node.js diterima. Hapus header buatan itu dari kode Anda.

## Bentuk data gempa

Endpoint gempa terbaru membungkus satu objek di `Infogempa.gempa`. Dua endpoint daftar memakai nama yang sama, tetapi isinya array 15 objek. Kode yang dibuat untuk salah satunya tidak bisa langsung dipakai untuk yang lain.

| Field | Contoh | Hal yang perlu diperhatikan |
| --- | --- | --- |
| `DateTime` | `2026-12-23T13:28:36+00:00` | Waktu UTC, pakai ini untuk perhitungan |
| `Tanggal`, `Jam` | `23 Des 2026`, `20:28:36 WIB` | Teks siap tampil dalam WIB |
| `Coordinates` | `-0.31,100.25` | Lintang lalu bujur dalam satu teks |
| `Magnitude` | `"2.9"` | Teks, ubah menjadi angka |
| `Kedalaman` | `9 km` | Teks beserta satuannya |
| `Dirasakan` | `II Bukittinggi` | Tidak ada pada daftar M 5,0 ke atas |
| `Potensi` | teks keterangan | Tidak ada pada daftar gempa dirasakan |

Urutan koordinat sering menimbulkan salah tempat di peta. BMKG menulis lintang lebih dulu, sedangkan GeoJSON meminta bujur lebih dulu.

## Kode dengan cache dan data cadangan

Informasi gempa tidak perlu diambil ulang untuk setiap pengunjung. Simpan hasilnya di server selama satu menit, dan pakai data terakhir ketika BMKG sedang tidak bisa dihubungi. Contoh berikut berjalan di Node.js tanpa paket tambahan.

```js
const BMKG = "https://www.bmkg.go.id/publik";
const simpanan = new Map();

async function ambilBmkg(jalur, umurMs) {
  const lama = simpanan.get(jalur);
  if (lama && Date.now() - lama.waktu < umurMs) return { ...lama, basi: false };

  try {
    const respons = await fetch(`${BMKG}/${jalur}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!respons.ok) throw new Error(`BMKG menjawab HTTP ${respons.status}`);
    const baru = { data: await respons.json(), waktu: Date.now() };
    simpanan.set(jalur, baru);
    return { ...baru, basi: false };
  } catch (galat) {
    if (lama) return { ...lama, basi: true };
    throw galat;
  }
}

function rapikanGempa(g) {
  const [lintang, bujur] = g.Coordinates.split(",").map(Number);
  return {
    waktu: new Date(g.DateTime),
    magnitudo: Number(g.Magnitude),
    kedalamanKm: Number.parseFloat(g.Kedalaman),
    lintang,
    bujur,
    wilayah: g.Wilayah,
    dirasakan: g.Dirasakan ?? null,
    potensi: g.Potensi ?? null,
  };
}

const { data } = await ambilBmkg("gempa", 60_000);
console.log(rapikanGempa(data.Infogempa.gempa));
```

Simpan sebagai `gempa.mjs`, lalu jalankan `node gempa.mjs`. Untuk daftar gempa dirasakan, ambil `gempa/dirasakan` dan terapkan `rapikanGempa` pada setiap isi array.

Nilai `basi` menandai data cadangan. Tampilkan waktu pengambilannya kepada pengguna, misalnya “Data pukul 14.05 WIB, pembaruan terakhir gagal”. Tanpa keterangan itu, orang bisa mengira tidak ada gempa baru.

## Membaca prakiraan cuaca

Respons cuaca berisi `lokasi` dan `data`. Prakiraannya ada di `data[0].cuaca`, yaitu array hari yang masing-masing berisi prakiraan per tiga jam. Hari terakhir bisa memuat lebih sedikit baris. Pada uji kami, tiga harinya berisi 8, 8, dan 2 prakiraan.

Tambahkan potongan ini di bawah kode sebelumnya untuk mencari prakiraan terdekat:

```js
const { data: cuaca } = await ambilBmkg("cuaca/31.71.01.1001", 3_600_000);

const berikutnya = cuaca.data[0].cuaca
  .flat()
  .find((c) => new Date(c.datetime) > new Date());

if (berikutnya) {
  console.log(cuaca.lokasi.desa, berikutnya.local_datetime);
  console.log(`${berikutnya.weather_desc}, ${berikutnya.t} °C`);
}
```

Field `t` adalah suhu, `hu` kelembapan, dan `ws` kecepatan angin dalam km/jam. Pakai `datetime` untuk membandingkan waktu karena nilainya UTC. Gunakan `local_datetime` untuk tampilan, sebab lokasi di Makassar dan Jayapura memakai zona waktu yang berbeda dari Jakarta.

Alamat pada field `image` bisa mengandung spasi. Lewatkan melalui `encodeURI()` sebelum memasangnya sebagai sumber gambar.

## Cantumkan BMKG sebagai sumber

Kedua repositori resmi mewajibkan Anda menyebut BMKG sebagai sumber data dan menampilkannya di aplikasi. Letakkan keterangannya dekat data, misalnya “Sumber: BMKG”, lalu sertakan waktu pembaruan. Menaruhnya hanya di README proyek tidak memenuhi permintaan untuk menampilkan sumber pada aplikasi.

Batasi pula janji fitur Anda. Endpoint ini memuat informasi gempa yang sudah dicatat, dan aplikasi Anda baru mengetahuinya setelah mengambil data. Jangan menamai notifikasinya “peringatan dini”. Untuk keputusan keselamatan, arahkan pengguna ke kanal resmi BMKG.

## Kapan memakai perantara?

Memanggil BMKG langsung sudah cukup untuk satu aplikasi dengan server sendiri. Anda perlu merawat cache, menangani perubahan alamat, dan memantau kegagalannya.

[API BMKG Indonesia di Orvix](/api-store/bmkg-indonesia) menyediakan data gempa terbaru, gempa dirasakan, dan cuaca dengan API key proyek yang sama untuk produk API Store lain. Layanannya gratis. Menurut [dokumentasinya](https://docs.orvix.id/id/api-store/bmkg-indonesia), data gempa disimpan 60 detik dan cuaca satu jam. Saat sumbernya terganggu, data cuaca lama bisa disajikan sampai enam jam, dan keadaan cache terlihat di `meta.cache`.

```bash
curl "https://api.orvix.id/v1/bmkg/weather?adm4=31.71.01.1001" \
  -H "Authorization: Bearer $ORVIX_API_KEY"
```

Kewajiban mencantumkan BMKG tetap berlaku jika datanya Anda ambil lewat perantara.

## Uji sebelum dipasang

1. Panggil semua endpoint yang dipakai dan pastikan tidak ada lagi alamat `data.bmkg.go.id` atau `api.bmkg.go.id` di kode.
2. Masukkan kode wilayah yang tidak ada, misalnya `31.71.01.9999`. Aplikasi harus menampilkan pesan lokasi tidak ditemukan.
3. Putuskan koneksi setelah data pertama tersimpan. Data lama harus tetap tampil dengan tanda waktu.
4. Bandingkan waktu dan koordinat satu gempa dengan situs BMKG untuk menangkap kesalahan zona waktu atau urutan lintang dan bujur.
