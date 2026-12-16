import { apiStorePricing } from "./pricing";
import { gatewayIntegration, type StoreApi, type DocumentApi } from "./products";

type Extraction = {
  file: string;
  fields: string;
  result: object;
  disclaimer: string;
  image?: { rejection: string; corrections: string };
  questions: { question: string; answer: string }[];
};

// Keep illustrative excerpts and integration code in the lazy product page.
const review = { needs_review: false, warnings: [], koreksi: [], referensi: {} };
export const extractions: Record<DocumentApi["id"], Extraction> = {
  "ktp-ocr": {
    file: "ktp.jpg",
    fields: "data.ktp memuat NIK, nama, tempat dan tanggal lahir, jenis kelamin, golongan darah, alamat hingga RT/RW, agama, status perkawinan, pekerjaan, kewarganegaraan, masa berlaku, serta tempat dan tanggal penerbitan. Nilai berupa teks atau null. Tanggal memakai format YYYY-MM-DD.",
    result: {
      ktp: {
        nik: "<16 digit>", nama: "<nama>", tanggal_lahir: "<YYYY-MM-DD>",
        alamat: "<alamat>", kelurahan: "<kelurahan>", kecamatan: "<kecamatan>",
        kota: "<kota>", provinsi: "<provinsi>",
      },
      ...review,
    },
    disclaimer: "KTP OCR membaca isi kartu. Layanan ini tidak memverifikasi identitas, mengakses Dukcapil, atau melakukan KYC.",
    image: { rejection: "not_ktp", corrections: "nama wilayah" },
    questions: [
      { question: "Bagaimana menyiapkan foto KTP?", answer: "Pastikan seluruh kartu masuk bingkai dan pencahayaan cukup. Periksa jenis dan ukuran file sebelum mengunggahnya." },
      { question: "Kapan hasil perlu diperiksa manual?", answer: "Jika needs_review bernilai true, cocokkan kolom yang ditandai dalam warnings dengan foto kartu sebelum memakai hasilnya." },
      { question: "Apakah foto yang ditolak tetap dihitung?", answer: "Biaya dikembalikan. Foto yang tidak menampilkan KTP atau tidak terbaca tetap masuk hitungan penolakan gambar." },
    ],
  },
  "npwp-ocr": {
    file: "npwp.jpg",
    fields: "data.npwp memuat nomor NPWP, nama, NIK, jalan, RT, RW, desa atau kelurahan, kecamatan, kabupaten atau kota, provinsi, dan KPP. Nilainya berupa teks atau null. alamat_baris mempertahankan susunan alamat pada kartu.",
    result: {
      npwp: { nomor_npwp: "<15 atau 16 digit>", nama: "<nama>", nik: "<16 digit>", kpp: "<KPP>" },
      alamat_baris: ["<baris alamat>"],
      detail: { npwp: { kode_kpp: "<kode>" }, nik: { kode_wilayah: "<kode>" } },
      ...review,
    },
    disclaimer: "NPWP OCR membaca isi kartu tanpa mengakses DJP, mengecek status pajak, atau melakukan KYC.",
    image: { rejection: "not_npwp", corrections: "alamat atau KPP" },
    questions: [
      { question: "Dari mana rincian NPWP dan NIK berasal?", answer: "API mengolah angka pada kartu untuk mengisi detail.npwp dan detail.nik. Jika nomornya hilang atau formatnya salah, rincian nomor tersebut bernilai null." },
      { question: "Bisakah saya melihat alamat seperti yang tercetak?", answer: "Ya. Baca alamat_baris untuk melihat baris asli dan koreksi untuk memeriksa perubahan alamat atau KPP." },
      { question: "Apakah batas penolakan digabung dengan KTP OCR?", answer: "Tidak. Setiap organisasi memiliki hitungan penolakan gambar terpisah untuk setiap produk OCR." },
    ],
  },
  "cv-extractor": {
    file: "cv.pdf",
    fields: "data.cv memuat nama lengkap, jabatan, kontak, lokasi, ringkasan, tautan, keahlian, riwayat kerja, dan pendidikan. Bagian lain masuk ke extra dengan judul aslinya. data.text berisi teks yang dibaca dari PDF.",
    result: {
      cv: {
        full_name: "<nama>", email: "<email>", phone: "<telepon>",
        skills: ["<keahlian>"], experience: [{ company: "<perusahaan>", title: "<jabatan>" }],
        education: [{ institution: "<institusi>", degree: null }], extra: [],
      },
      text: "<teks PDF>",
    },
    disclaimer: "CV Extractor menyusun isi CV tanpa memverifikasi identitas atau melakukan KYC.",
    questions: [
      { question: "Apakah CV hasil pindai bisa diproses?", answer: "PDF harus memiliki lapisan teks. Jika file hanya berisi gambar hasil pindai, API mengembalikan 422 empty_pdf_text dan seluruh biaya dikembalikan." },
      { question: "Bagaimana jika kandidat tidak menulis gelar?", answer: "Kolom degree hanya diisi bila gelar tercantum secara eksplisit. Informasi yang tidak tersedia ditandai dengan null, objek kosong, atau daftar kosong sesuai jenis kolom." },
      { question: "Ke mana bagian seperti sertifikasi masuk?", answer: "Bagian yang tidak cocok dengan kolom standar disimpan dalam extra pada hasil JSON, lengkap dengan judul bagian dari CV." },
    ],
  },
};

export function requestExamples(api: StoreApi) {
  const url = gatewayIntegration.baseUrl + api.endpoint;
  const auth = '  -H "Authorization: Bearer $ORVIX_API_KEY"';
  if (api.group === "data") {
    const request = api.method === "POST"
      ? [`curl -X POST "${url}"`, auth, '  -H "Content-Type: application/json"', '  --data "{\\"nik\\":\\"$NIK\\"}"']
      : [`curl "${url}${api.query ? `?${api.query}` : ""}"`, auth];
    return { curl: request.join(" \\\n") };
  }

  const { file } = extractions[api.id];
  const timeout = apiStorePricing.timeoutSeconds;
  return {
    curl: [`curl "${url}"`, auth, `  --max-time ${timeout}`, `  -F "file=@${file}"`].join(" \\\n"),
    javascript: `import { readFile } from "node:fs/promises";

const file = "${file}";
const form = new FormData();
form.append("file", new Blob([await readFile(file)]), file);

const response = await fetch("${url}", {
  method: "POST",
  headers: { Authorization: "Bearer " + process.env.ORVIX_API_KEY },
  body: form,
  signal: AbortSignal.timeout(${timeout * 1000}),
});
const body = await response.json();
if (!response.ok) throw new Error(body.error.code ?? body.error.type);
const data = body.data;`,
    python: `import os
import requests

with open("${file}", "rb") as document:
    response = requests.post(
        "${url}",
        headers={"Authorization": "Bearer " + os.environ["ORVIX_API_KEY"]},
        files={"file": document},
        timeout=${timeout},
    )
response.raise_for_status()
data = response.json()["data"]`,
  };
}
