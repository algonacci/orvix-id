---
title: "API Key Bocor: Langkah Pertama dan Cara Mengusutnya"
description: Cabut key, simpan log, cari sumber kebocoran di riwayat Git, lalu nilai dampaknya. Ada perintah siap pakai dan tanda kapan perlu ahli forensik.
date: 2026-12-30
keyword: api key bocor
cover_query: "old key wooden table"
cover: https://images.unsplash.com/photo-1632849369576-06cb097fe68f?ixid=M3wyNzE0OTV8MHwxfHNlYXJjaHw1fHxvbGQlMjBrZXklMjB3b29kZW4lMjB0YWJsZXxlbnwxfDB8fHwxNzk4NjQ1MTIzfDA&ixlib=rb-4.1.0
cover_alt: "Kunci kuningan bertali putih di atas meja kayu"
cover_author: "Konstantin Evdokimov"
cover_author_url: https://unsplash.com/@constantinevdokimov?utm_source=omniflow_content_hub&utm_medium=referral
cover_source_url: https://unsplash.com?utm_source=omniflow_content_hub&utm_medium=referral
---

Kalau API key bocor, cabut key itu lebih dulu, baru cari tahu penyebabnya. Menghapus file atau commit yang memuatnya tidak cukup, karena salinannya bisa sudah ada di tempat lain dan key tetap berlaku sampai dicabut.

Setelah itu, simpan log sebelum ada yang terhapus. Log inilah yang menjawab dua pertanyaan berikutnya: apakah key sempat dipakai orang lain, dan apakah masalahnya hanya di key itu.

## Urutan kerja pada jam pertama

| Urutan | Tindakan | Alasannya |
| --- | --- | --- |
| 1 | Catat nama key, proyek, izin, dan jam ditemukan | Dibutuhkan untuk mencocokkan log |
| 2 | Cabut key dan pasang penggantinya | Menghentikan pemakaian lewat key itu |
| 3 | Salin log aplikasi, server, dan data pemakaian | Log lama bisa tertimpa otomatis |
| 4 | Cari lokasi kebocoran | Key pengganti bisa bocor lewat jalan yang sama |
| 5 | Nilai dampaknya | Menentukan siapa yang perlu diberi tahu |

Jika key dipakai aplikasi yang sedang berjalan, siapkan key baru lalu cabut yang lama secepatnya. Gangguan singkat biasanya lebih ringan daripada membiarkan key yang sudah terbuka tetap aktif.

Jangan menempelkan key ke grup chat atau tiket saat melapor. Sebut nama key dan proyeknya saja.

## Pastikan key lama benar-benar mati

Kirim satu permintaan dengan key lama setelah mencabutnya. Contoh ini membaca key tanpa menampilkannya di layar dan tanpa menuliskannya di perintah:

```bash
read -rs KEY_LAMA
curl -s -w '\n%{http_code}\n' https://api.orvix.id/v1/chat/completions \
  -H "Authorization: Bearer $KEY_LAMA" \
  -H "Content-Type: application/json" \
  -d '{"model":"orvix/auto","messages":[{"role":"user","content":"tes"}]}'
unset KEY_LAMA
```

Di Orvix, key yang sudah dicabut dijawab dengan status 401 dan pesan `API key has been revoked`, sesuai [dokumentasi autentikasi](https://docs.orvix.id/id/authentication). Jika jawabannya 200, key itu masih aktif. Untuk layanan lain, ganti alamatnya dan cocokkan dengan dokumentasi mereka.

## Cari kebocoran di riwayat Git

Key yang pernah masuk commit tetap ada di riwayat walaupun barisnya sudah dihapus. Cari berdasarkan awalan key, bukan nilai lengkapnya, supaya key tidak ikut tersimpan di riwayat terminal:

```bash
git log --all --oneline -S'orv-sk_live_'
```

Perintah itu menampilkan commit yang menambah atau menghapus teks tersebut di semua cabang yang ada di komputer Anda. Commit paling bawah biasanya yang pertama memasukkannya. Untuk melihat nama file tanpa menampilkan isinya, tambahkan `--name-only`.

Kalau ketemu, Anda mungkin ingin langsung menulis ulang riwayat Git. [Panduan GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository) justru menyarankan mencabut atau mengganti rahasianya dulu. Setelah key tidak bisa dipakai, riwayat umumnya tidak perlu diubah. Penulisan ulang mengubah hash commit, mengganggu pull request yang masih terbuka, dan tidak menghapus salinan di komputer orang lain.

Kalau riwayat Git bersih, periksa tempat lain yang sering menyimpan key:

- kode JavaScript yang dikirim ke browser, termasuk hasil build
- log CI dan log aplikasi yang mencatat header permintaan
- file `.env` yang ikut masuk ke image Docker atau folder publik
- tangkapan layar, dokumen bersama, dan riwayat chat

## Baca log untuk melihat dampaknya

Tentukan rentang waktunya, yaitu sejak key pertama kali terbuka sampai dicabut. Lalu bandingkan catatan aplikasi Anda dengan data pemakaian di penyedia. Permintaan yang tercatat di penyedia tetapi tidak ada di aplikasi patut dicurigai.

Misalnya, aplikasi mencatat 1.200 permintaan pada hari itu, sedangkan penyedia mencatat 1.950. Selisih 750 permintaan perlu dijelaskan. Penyebabnya bisa retry, tugas terjadwal, atau orang lain. Cocokkan jam, model, dan alamat IP jika datanya tersedia sebelum menyimpulkan.

Kerugiannya tergantung izin key. Key yang hanya bisa memanggil model AI berisiko menghabiskan saldo. Key yang bisa membaca data pelanggan berisiko lebih besar, dan Anda mungkin punya kewajiban hukum untuk memberi tahu pihak yang terdampak.

## Kapan perlu bantuan ahli forensik

Banyak kasus selesai setelah key diganti dan sumbernya ditutup, misalnya key yang tidak sengaja masuk repo dan belum pernah dipakai orang lain. Cari bantuan jika menemukan salah satu tanda ini:

- key pengganti ikut bocor dan sumbernya belum ditemukan
- ada login, akun, atau proses asing di server
- log terhapus atau ada rentang waktu yang hilang
- data pelanggan mungkin ikut diakses
- hasil pemeriksaan akan dipakai untuk proses hukum

Pada keadaan itu, jangan memasang ulang server atau membersihkan file dulu. Batasi akses jaringannya, simpan salinan disk dan log, lalu catat siapa melakukan apa dan jam berapa. Membersihkan terlalu cepat bisa menghapus petunjuk tentang cara pelaku masuk.

Salah satu yang bisa dihubungi adalah [layanan investigasi keamanan siber Rokade](https://rokade.co.id/id/solution/cyber-investigation "nofollow"). Menurut halaman layanannya, mereka mengumpulkan log dari sistem terdampak, menyusun kronologi serangan, dan memberi rekomendasi perbaikan. Rokade adalah rekan kami. Bandingkan juga dengan penyedia lain sesuai kebutuhan Anda.

## Kurangi dampak kebocoran berikutnya

Anggap suatu hari ada key yang bocor lagi, lalu batasi kerusakannya dari sekarang.

1. **Pisahkan key** untuk pengembangan dan produksi, juga untuk tiap aplikasi. Saat satu bocor, yang lain tetap jalan.
2. **Beri izin sekecil mungkin.** Di Orvix, key untuk memanggil model cukup memakai izin `ai:invoke`.
3. **Pasang batas belanja.** Orvix menyediakan [batas permintaan per menit dan batas belanja bulanan](https://docs.orvix.id/id/rate-limits) untuk setiap key. Pembaruan hitungan belanja bisa terlambat sampai 30 detik, jadi sisakan jarak dari angka yang benar-benar Anda sanggupi.
4. **Panggil API dari server.** Key yang dikirim ke browser bisa dibaca siapa pun yang membuka halamannya.
5. **Tolak key sebelum masuk commit.** GitHub punya [push protection](https://docs.github.com/en/code-security/concepts/secret-security/push-protection) yang menahan push berisi rahasia yang dikenalinya.

Untuk pemeriksaan di komputer sendiri, simpan skrip ini sebagai `.git/hooks/pre-commit`, lalu jalankan `chmod +x .git/hooks/pre-commit`:

```sh
#!/bin/sh
if git diff --cached -U0 | grep -qE '^\+.*orv-sk_live_[A-Za-z0-9_-]{8,}'; then
  echo "Commit ditolak: ada API key di perubahan ini." >&2
  exit 1
fi
```

Skrip itu hanya mengenali key Orvix. Tambahkan pola untuk layanan lain yang Anda pakai. Hook ini juga tidak ikut tersalin saat repo di-clone, jadi setiap anggota tim perlu memasangnya sendiri.

Jika Anda memakai beberapa penyedia model, [AI Gateway Orvix](/ai-gateway) mengurangi jumlah key penyedia yang harus disimpan aplikasi. Risikonya ikut terpusat di satu key, jadi batas belanja dan pemisahan key tetap perlu. Kalau aplikasi mendadak menerima 429 setelah batas dipasang, baca [cara membedakan penyebab error 429](/blog/error-429-api-ai).
