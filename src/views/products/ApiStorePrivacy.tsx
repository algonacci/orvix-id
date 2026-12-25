import type { ReactNode } from "react";
import { MessageCircle } from "lucide-react";
import { apiStorePrivacyPath, whatsappDisplay, whatsappFor } from "@/data/siteContent";
import ProductLayout from "./ProductLayout";

const heading = "text-2xl font-bold leading-tight text-foreground sm:text-3xl";

function Part({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="max-w-3xl">
      <h2 id={id} className={heading}>{title}</h2>
      <div className="mt-5 space-y-4 leading-7 text-text-secondary [overflow-wrap:anywhere]">{children}</div>
    </section>
  );
}

const steps = [
  ["Dokumen dikirim", "Sistem Anda mengirim foto KTP, foto kartu NPWP, atau CV PDF ke API Store memakai API key proyek."],
  ["Diproses di memori", "Foto KTP dan NPWP diproses di memori dan dikirim ke model untuk dibaca. CV PDF diproses untuk mengambil teksnya. Isi dokumen tidak ditulis ke penyimpanan Orvix."],
  ["Hasil dikirim kembali", "Hasil ekstraksi dalam bentuk JSON dikirim ke sistem Anda dalam respons yang sama."],
  ["Selesai", "Setelah respons dikirim, Orvix tidak menyimpan file, foto, teks, maupun hasil ekstraksinya. Yang tersisa hanya catatan pemakaian."],
];

export default function ApiStorePrivacy() {
  const whatsapp = whatsappFor(apiStorePrivacyPath);
  return (
    <ProductLayout
      eyebrow="API Store · Privasi data"
      title="Privasi data di API Store"
      description="Penjelasan untuk perusahaan yang ingin mengirim KTP, NPWP, atau CV ke API Store: apa yang terjadi pada dokumen, apa yang disimpan, dan ke mana pemilik data mengajukan haknya."
      breadcrumb={[{ name: "Beranda", path: "/" }, { name: "API Store", path: "/api-store" }, { name: "Privasi data", path: apiStorePrivacyPath }]}
    >
      <Part id="cakupan" title="Halaman ini berlaku untuk apa?">
        <p>Halaman ini hanya berlaku untuk <a href="/api-store" className="font-semibold text-primary underline underline-offset-4">API Store</a>: ekstraksi dokumen (KTP OCR, NPWP OCR, CV Extractor) dan API data Indonesia.</p>
        <p className="border-l-2 border-primary/60 pl-4"><strong className="text-foreground">Tidak berlaku untuk AI Gateway</strong> maupun paket AI: AI Plan, Token Plan, dan Coding Plan. Permintaan ke produk tersebut tidak termasuk zero data retention yang dijelaskan di halaman ini.</p>
      </Part>

      <Part id="peran" title="Peran Orvix dan peran Anda">
        <p>Dalam Undang-Undang Pelindungan Data Pribadi (UU PDP), ada dua peran utama.</p>
        <ul className="list-disc space-y-3 pl-6">
          <li><strong className="text-foreground">Anda sebagai pengendali data.</strong> Perusahaan yang mengirim dokumen menentukan untuk apa data itu dipakai dan bertanggung jawab atas dasar pemrosesannya, misalnya persetujuan dari pemilik KTP atau pelamar kerja.</li>
          <li><strong className="text-foreground">Orvix sebagai pemroses data.</strong> Orvix memproses dokumen atas permintaan Anda untuk membaca isinya dan mengembalikan hasilnya.</li>
        </ul>
      </Part>

      <Part id="alur" title="Apa yang terjadi pada dokumen">
        <ol className="space-y-4">
          {steps.map(([title, body], index) => (
            <li key={title} className="flex gap-4">
              <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full border border-primary/40 text-sm font-semibold text-primary">{index + 1}</span>
              <p><strong className="text-foreground">{title}.</strong> {body}</p>
            </li>
          ))}
        </ol>
        <p>Inilah yang kami maksud dengan zero data retention: Orvix tidak menyimpan isi dokumen setelah permintaan selesai.</p>
      </Part>

      <Part id="disimpan" title="Apa yang disimpan dan apa yang tidak">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <h3 className="font-bold text-foreground">Disimpan</h3>
            <p className="mt-2 text-sm leading-6">Metadata permintaan: produk, operasi, status, dan latensi. Data ini muncul di catatan pemakaian proyek Anda.</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <h3 className="font-bold text-foreground">Tidak disimpan</h3>
            <p className="mt-2 text-sm leading-6">File yang diunggah, foto, teks dokumen, dan hasil ekstraksi seperti nama, NIK, NPWP, alamat, atau riwayat kerja.</p>
          </div>
        </div>
        <p>Karena isi dokumen tidak disimpan, Orvix tidak bisa mengirim ulang hasil ekstraksi yang lama. Simpan hasilnya di sistem Anda sendiri bila masih dibutuhkan.</p>
      </Part>

      <Part id="hak" title="Hak pemilik data menurut UU PDP">
        <p>Orang yang datanya ada di dokumen, misalnya pemilik KTP atau pelamar kerja, punya hak antara lain untuk:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>mendapat informasi tentang siapa yang memproses datanya dan untuk apa,</li>
          <li>mengakses dan mendapat salinan datanya,</li>
          <li>memperbaiki data yang keliru,</li>
          <li>meminta pemrosesan dihentikan atau datanya dihapus,</li>
          <li>menarik kembali persetujuan yang pernah diberikan.</li>
        </ul>
        <p><strong className="text-foreground">Ke mana mengajukannya?</strong> Ajukan ke perusahaan yang meminta dokumen Anda, karena merekalah pengendali datanya. Orvix tidak menyimpan isi dokumen, jadi tidak ada salinan dokumen Anda di Orvix untuk diakses atau dihapus. Pengendali data yang membutuhkan informasi dari Orvix untuk menjawab permintaan itu bisa menghubungi kami.</p>
      </Part>

      <Part id="kontak" title="Menghubungi Orvix">
        <p>Untuk pertanyaan tentang privasi data di API Store, hubungi Orvix melalui WhatsApp di {whatsappDisplay}. Pemilik data sebaiknya lebih dulu menghubungi perusahaan yang meminta dokumennya.</p>
        <a href={whatsapp} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-primary/40 px-4 py-3 text-sm font-semibold text-primary hover:bg-primary/10">
          <MessageCircle size={17} className="shrink-0" aria-hidden="true" />
          Tanya lewat WhatsApp
        </a>
      </Part>
    </ProductLayout>
  );
}
