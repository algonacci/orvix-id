---
title: Cara Mengukur Waktu Respons API AI
description: Pisahkan waktu tunggu hingga teks pertama muncul dari waktu hingga jawaban selesai. Coba contoh pengukuran streaming di sisi aplikasi.
date: 2026-12-17
keyword: waktu respons API AI
cover_query: search engine optimization analytics
cover: https://images.unsplash.com/photo-1560472354-b33ff0c44a43?ixid=M3wyNzE0OTV8MHwxfHNlYXJjaHwxfHxzZWFyY2glMjBlbmdpbmUlMjBvcHRpbWl6YXRpb24lMjBhbmFseXRpY3N8ZW58MXwwfHx8MTc5NjcxNjIxOXww&ixlib=rb-4.1.0
cover_alt: "Layar komputer menampilkan grafik analitik"
cover_author: "Stephen Phillips - Hostreviews.co.uk"
cover_author_url: https://unsplash.com/@hostreviews?utm_source=omniflow_content_hub&utm_medium=referral
cover_source_url: https://unsplash.com?utm_source=omniflow_content_hub&utm_medium=referral
---

Untuk mengukur waktu respons API AI, jalankan pencatat waktu sebelum permintaan dikirim, saat teks pertama yang bisa dibaca tiba, dan saat aliran berakhir. Selisih dari titik awal ke dua kejadian terakhir memberi Anda dua angka. Gunakan satuan milidetik dan tulis di mana Anda mengukurnya.

Pengguna chat mulai membaca saat kata pertama muncul. Aplikasi yang mengimpor hasil sebagai JSON biasanya harus menunggu seluruh jawaban sebelum bisa memprosesnya. Kedua aplikasi bisa memakai model yang sama dan tetap membutuhkan ukuran kecepatan yang berbeda.

## Pilih titik awal dan akhir

Mulai pencatat waktu tepat sebelum aplikasi mengirim permintaan. Untuk respons streaming, catat saat potongan teks pertama yang bisa dibaca tiba. Sebuah potongan awal bisa saja hanya membawa informasi peran atau teks kosong. Jika Anda menghentikan jam saat itu, hasilnya terlalu optimistis.

Catat juga waktu saat aliran data selesai. Selisih antara kedua angka menunjukkan berapa lama aplikasi masih menunggu setelah mulai menerima teks. Jawaban yang panjang memberi konteks berbeda dari balasan singkat, jadi simpan juga ukuran keluarannya.

## Ukur di tempat aplikasi menerima data

Contoh JavaScript ini menerima fungsi yang membuka aliran Chat Completions dengan format kompatibel OpenAI. Panggil fungsi itu di server. Gunakan model yang mendukung streaming dan kirim opsi `stream: true` saat membuka permintaan.

```js
async function ukurRespons(bukaStream) {
  const mulai = performance.now();
  const stream = await bukaStream();
  let teksPertamaMs = null;
  let panjang = 0;

  for await (const bagian of stream) {
    const teks = bagian.choices?.[0]?.delta?.content ?? "";
    if (teksPertamaMs === null && teks.trim()) {
      teksPertamaMs = performance.now() - mulai;
    }
    panjang += teks.length;
  }

  return {
    teksPertamaMs,
    selesaiMs: performance.now() - mulai,
    panjang,
  };
}
```

Nilai `null` berarti tidak ada teks yang bisa dibaca selama pengukuran. Periksa apakah model mengirim panggilan alat atau respons kosong. Simpan kegagalan permintaan secara terpisah agar laporan juga menunjukkan berapa kali pengguna tidak mendapat jawaban.

## Periksa alat ukur dengan respons buatan

Sebelum membayar permintaan uji, pastikan fungsi tadi membedakan potongan kosong dan teks yang terbaca. Contoh berikut memakai generator asinkron lokal. Anda bisa menjalankannya bersama fungsi di atas tanpa kunci API.

```js
async function* contohStream() {
  for (const content of ["", " ", "Halo", " dunia"]) {
    yield { choices: [{ delta: { content } }] };
  }
}

const hasil = await ukurRespons(contohStream);
console.assert(hasil.teksPertamaMs !== null);
console.assert(hasil.selesaiMs >= hasil.teksPertamaMs);
console.assert(hasil.panjang === 11);
```

Spasi di awal ikut dihitung dalam panjang teks, tetapi pencatat waktu teks pertama baru berhenti saat menerima “Halo”. Coba ganti isi daftar dengan dua string kosong. Kali ini Anda seharusnya mendapatkan panjang nol dan waktu teks pertama bernilai `null`. Gunakan contoh ini untuk memeriksa logika pencatatan saja. Generator lokal tidak menggambarkan waktu respons model melalui jaringan.

Nilai `panjang` pada kode mengukur panjang string JavaScript dalam unit UTF-16. Dua kalimat dengan panjang yang sama bisa memiliki jumlah token yang berbeda. Gunakan informasi pemakaian dari penyedia untuk menghitung biaya. Jangan mengonversi nilai panjang tadi langsung menjadi token.

## Bandingkan hasil yang setara

Gunakan instruksi, panjang masukan, dan batas keluaran yang sama. Ulangi beberapa kali dengan model yang ditentukan secara eksplisit. Jika Anda memakai pemilihan otomatis di [AI Gateway Orvix](/ai-gateway), catat model aktual dari respons agar hasilnya bisa dikelompokkan.

Siapkan dua kelompok pekerjaan. Kelompok pertama meminta jawaban satu kalimat. Kelompok kedua meminta penjelasan atas satu potongan kode dengan contoh uji. Jalankan keduanya bergantian pada tiap model agar perubahan kondisi jaringan selama pengujian tidak hanya memengaruhi satu kelompok.

Dalam setiap catatan, simpan jenis pekerjaan, model aktual, waktu teks pertama, waktu selesai, dan status permintaan. Jika aplikasi mencoba ulang, beri penanda yang menghubungkan percobaan itu ke tindakan pengguna semula. Pengguna yang menekan tombol sekali tetap menunggu selama percobaan pertama gagal dan percobaan berikutnya berjalan.

## Baca hasil dari sudut pandang pengguna

Misalkan dalam satu percobaan fiktif jawaban A mulai muncul setelah setengah detik dan selesai setelah delapan detik. Jawaban B baru muncul setelah dua detik, tetapi selesai pada detik kelima. Pilihan yang nyaman untuk membaca penjelasan sambil menunggu bisa berbeda dari pilihan untuk mengisi formulir otomatis.

Jika Anda membangun fitur chat, amati pula jeda setelah kalimat pertama. Teks pembuka yang cepat disusul jeda panjang bisa membuat pengguna mengira aplikasi berhenti. Catat waktu setiap potongan untuk satu sesi uji yang bermasalah, lalu cari rentang ketika tidak ada teks yang bisa ditampilkan. Hindari menyimpan isi percakapan pengguna di log pengukuran.

Untuk pekerjaan terstruktur, tambahkan satu titik ukur setelah aplikasi selesai memeriksa hasilnya. Jawaban yang cepat tetapi gagal dibaca sebagai JSON masih menyisakan pekerjaan. Proses koreksi atau pengulangan bisa menghabiskan lebih banyak waktu daripada selisih awal antarmodel.

Periksa juga sebaran waktu untuk satu jenis pekerjaan. Urutkan percobaan yang berhasil dari yang tercepat hingga terlambat dan lihat nilai tengahnya. Buka beberapa percobaan paling lambat satu per satu. Pisahkan permintaan yang baru berhasil setelah pengulangan, lalu laporkan jumlah permintaan yang gagal sepenuhnya bersama hasil tadi.

## Bagaimana jika yang diuji adalah coding agent?

Untuk pengembang yang mencari paket AI bagi coding agent dengan pembayaran rupiah, [Coding Plan Orvix](/coding) menyediakan jalur khusus melalui plugin. Periksa [harga dan cakupan paket](/harga) sebelum mencoba. Contoh pengukuran streaming di atas berlaku untuk permintaan yang Anda kendalikan di aplikasi. Agent di editor memiliki aktivitas lain yang juga membutuhkan waktu.

Sebagai latihan, gunakan repositori contoh dan minta agent memperbaiki satu tes yang sengaja dibuat gagal. Mulai dari kondisi berkas yang sama untuk setiap percobaan. Catat kapan agent mulai menampilkan jawaban, kapan perubahan berkas selesai, dan kapan pengujian terakhir berhasil.

Bila agent menunggu proses instalasi dependensi, waktu tersebut ikut memperpanjang sesi meskipun respons model sudah diterima. Ulangi percobaan dengan dependensi terpasang untuk menguji dugaan itu. Periksa juga [konfigurasi OpenCode dan pemilihan model](/blog/opencode-api-orvix) agar sesi yang dibandingkan memakai jalur yang Anda maksud.

## Temukan titik yang menahan tampilan

Terakhir, bandingkan catatan server dengan waktu munculnya teks di layar. Jika server segera menerima potongan teks tetapi pengguna baru melihatnya sekaligus di akhir, cek apakah aplikasi menampung seluruh respons sebelum mengirimnya ke browser. Perubahan pada cara aplikasi meneruskan data bisa lebih berguna daripada mengganti model.

Buka halaman uji di browser dan tandai saat permintaan dimulai. Tambahkan penanda kedua ketika elemen jawaban pertama kali berisi teks. Hitung durasi di browser dengan jam yang sama. Di server, hitung lagi durasi pengiriman secara terpisah. Mengurangi cap waktu mentah dari dua mesin yang berbeda dapat menghasilkan selisih yang menyesatkan.

Sebagai pemeriksaan terakhir, ulangi permintaan tanpa komponen tampilan yang memformat Markdown. Jika teks biasa segera terlihat tetapi tampilan lengkap terlambat, periksa kapan aplikasi mulai memformat kode dan memperbarui halaman. Simpan catatan percobaan ini bersama contoh masukan agar Anda dapat menguji perbaikan berikutnya dengan beban yang sama.
