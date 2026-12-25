import { ArrowRight, MessageCircle } from "lucide-react";
import { FaqList } from "@/components/FaqSection";
import { extractions, requestExamples } from "@/data/apiExamples";
import { apiStorePricing as limits, formatIdr, formatNumber } from "@/data/pricing";
import { apiBasePath, apiCatalog, apiStore, type DocumentApi, type StoreApi } from "@/data/products";
import { apiStorePrivacyPath, whatsappText } from "@/data/siteContent";
import ProductLayout, { CodeExample, PlatformLink } from "./ProductLayout";

const columns = "grid items-start gap-7 lg:grid-cols-2 lg:gap-12";
const copy = "min-w-0 space-y-4 leading-7 text-text-secondary [overflow-wrap:anywhere]";
const heading = "text-2xl font-bold leading-tight text-foreground sm:text-3xl sm:leading-9";

function QuoteLink({ api }: { api: DocumentApi }) {
  const message = `Halo Orvix, saya ingin meminta penawaran ${api.name} untuk volume besar.\nPerkiraan volume per bulan: … dokumen.`;
  return (
    <a href={whatsappText(message)} target="_blank" rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-xl border border-primary/40 px-4 py-3 text-sm font-semibold text-primary hover:bg-primary/10">
      <MessageCircle size={17} className="shrink-0" aria-hidden="true" />
      <span className="text-balance">Butuh volume besar? Minta penawaran</span>
    </a>
  );
}

function Integration({ api }: { api: StoreApi }) {
  const examples = requestExamples(api);
  return (
    <section className={columns}>
      <div className={copy}>
        <h2 className={heading}>Cara menggunakan {api.name}</h2>
        <p><code className="text-sm text-primary">{api.method} {apiBasePath}{api.endpoint}</code></p>
        <p>Buat API key proyek dengan scope <code>{api.scope}</code> atau <code>api_store:all</code>. Simpan key dalam variabel lingkungan <code>ORVIX_API_KEY</code> di server Anda.</p>
        {api.group === "document" ? (
          <p>Kirim {extractions[api.id].image ? "foto JPEG, PNG, atau WebP" : "PDF yang memiliki lapisan teks"} maksimal {limits.maxUploadMb} MB sebagai <code>multipart/form-data</code>. Gunakan kolom <code>file</code> dan atur waktu tunggu minimal {limits.timeoutSeconds} detik.</p>
        ) : (
          <>
            <p>{api.usage}</p>
            {api.disclaimer && <p className="border-l-2 border-primary/60 pl-4">{api.disclaimer}</p>}
            <p className="text-sm"><strong>Sumber data</strong><br />{api.source}</p>
            {api.id === "regional-indonesia" && (
              <p><a href="/wilayah" className="font-semibold text-primary underline underline-offset-4">Jelajahi halaman wilayah Indonesia →</a></p>
            )}
          </>
        )}
        <a href={api.docsUrl} className="inline-block font-semibold text-primary underline underline-offset-4">Dokumentasi {api.name} →</a>
      </div>
      <div className="min-w-0 space-y-3">
        <CodeExample label="Contoh request · curl" code={examples.curl} />
        {examples.javascript && <>
          <details className="rounded-2xl border border-white/10 bg-white/[0.03]">
            <summary className="cursor-pointer px-5 py-4 text-sm font-semibold">JavaScript (Node.js)</summary>
            <CodeExample label="JavaScript" code={examples.javascript} />
          </details>
          <details className="rounded-2xl border border-white/10 bg-white/[0.03]">
            <summary className="cursor-pointer px-5 py-4 text-sm font-semibold">Python (requests)</summary>
            <CodeExample label="Python" code={examples.python} />
          </details>
        </>}
      </div>
    </section>
  );
}

function Result({ api }: { api: DocumentApi }) {
  const extraction = extractions[api.id];
  return (
    <section className={columns}>
      <div className={copy}>
        <h2 className={heading}>Apa yang dikembalikan?</h2>
        <p>{extraction.fields}</p>
        {!extraction.image && <p>Dokumentasi CV tidak mencantumkan penanda <code>needs_review</code>. Gunakan <code>data.text</code> untuk memeriksa kolom yang kosong atau meragukan.</p>}
        {extraction.image && <>
          <h3 className="pt-2 text-lg font-bold text-foreground">Kapan perlu diperiksa?</h3>
          <p>Jika ada peringatan, <code>needs_review</code> bernilai <code>true</code>. Minta seseorang mencocokkan hasil dengan foto sebelum menggunakan data.</p>
          <ul className="space-y-3 text-sm leading-6">
            <li><code className="text-primary">warnings</code> menunjukkan kolom yang gagal dalam pemeriksaan format atau konsistensi, beserta kode dan pesan.</li>
            <li><code className="text-primary">koreksi</code> mencatat nilai awal dan pengganti untuk {extraction.image.corrections} yang disesuaikan dengan acuan.</li>
            <li><code className="text-primary">referensi</code> berisi acuan wilayah dan NIK atau objek kosong jika acuan tidak tersedia.</li>
          </ul>
        </>}
        <p className="border-l-2 border-primary/60 pl-4">{extraction.disclaimer}</p>
      </div>
      <CodeExample label="Cuplikan respons JSON · data ilustratif" code={JSON.stringify({ data: extraction.result }, null, 2)} />
    </section>
  );
}

function Cost({ api }: { api: DocumentApi }) {
  return (
    <section className={`${columns} rounded-3xl border border-primary/25 bg-primary/[0.035] p-6 sm:p-8`}>
      <div className={copy}>
        <h2 className={heading}>Biaya {api.name}</h2>
        <p><strong className="text-primary">{apiStore.priceLabel}.</strong> Orvix memotong saldo organisasi saat menerima permintaan untuk diproses. Jika gagal, seluruh biaya kembali, termasuk jika koneksi terputus sebelum respons diterima.</p>
        <p>Jika saldo kurang, API mengembalikan <code>402 insufficient_balance</code> sebelum pemrosesan dimulai.</p>
      </div>
      <div>
        <h3 className="font-bold">Contoh biaya jika semua dokumen berhasil dibaca</h3>
        <dl className="mb-6 mt-3 divide-y divide-white/10">
          {limits.exampleVolumes.map((volume) => (
            <div key={volume} className="flex flex-wrap items-baseline justify-between gap-2 py-4">
              <dt className="text-sm text-text-secondary">{formatNumber(volume)} dokumen</dt>
              <dd className="text-xl font-bold">{formatIdr(volume * api.priceIdr)}</dd>
            </div>
          ))}
        </dl>
        <QuoteLink api={api} />
      </div>
    </section>
  );
}

function Limits({ api }: { api: StoreApi }) {
  const image = api.group === "document" && extractions[api.id].image;
  return (
    <section className="border-y border-white/10 py-8">
      <h2 className={heading}>Batas pemakaian{api.group === "document" && " dan privasi"}</h2>
      <div className="mt-6 grid gap-6 text-sm leading-7 text-text-secondary [overflow-wrap:anywhere] md:grid-cols-2">
        <p><strong className="text-foreground">Batas bawaan per API key</strong><br />
          {api.requestsPerMinute} permintaan per menit untuk kelompok {api.group === "document" ? "ekstraksi dokumen" : "data Indonesia"}. Hitungan gratis dan berbayar terpisah. Batas khusus pada key menggantikan batas bawaan. Saat laju terlampaui, API mengembalikan HTTP 429. Tunggu sesuai jumlah detik di <code>Retry-After</code>.</p>
        {api.group === "data" && (api.sharedQuota ? (
          <p><strong className="text-foreground">Kuota bersama</strong><br />
            Hospitals Indonesia dan Universities Indonesia berbagi {formatNumber(limits.sharedDirectoryCalls)} panggilan per organisasi dalam {limits.directoryWindowHours} jam berjalan. Setelah kuota habis, API mengembalikan <code>429 daily_limit_exceeded</code>.</p>
        ) : (
          <p><strong className="text-foreground">Penggunaan gratis</strong><br />
            Panggilan tidak memotong saldo. Catatan pemakaian proyek mencakup produk, operasi, status, dan latensi.</p>
        ))}
        {api.group === "document" && <p><strong className="text-foreground">Privasi dokumen</strong><br />
          Orvix tidak menyimpan file yang Anda unggah. {image && "Foto diproses di memori dan dikirim ke model untuk dibaca. "}Catatan pemakaian hanya memuat produk, operasi, status, dan latensi. <a href={apiStorePrivacyPath} className="font-semibold text-primary underline underline-offset-4">Baca privasi data API Store</a></p>}
        {image && <>
          <p><strong className="text-foreground">Gambar yang ditolak</strong><br />
            Maksimal {limits.rejectedImagesPerHour} penolakan per produk per organisasi dalam satu jam berjalan. Hanya kartu yang salah (<code>{image.rejection}</code>) atau gambar tak terbaca (<code>unreadable_image</code>) yang dihitung. Setelah itu, API mengembalikan <code>429 too_many_rejected_images</code> dengan <code>Retry-After</code>.</p>
          <p><strong className="text-foreground">Ekstraksi bersamaan</strong><br />
            Setiap organisasi dapat memproses hingga {limits.concurrentImages} gambar sekaligus per produk. Jika menerima <code>429 too_many_concurrent_requests</code>, masukkan unggahan berikutnya ke antrean dan ikuti <code>Retry-After</code>. Kedua batas gambar berlaku sebelum saldo dipotong.</p>
        </>}
      </div>
    </section>
  );
}

export default function ApiStoreProduct({ slug }: { slug: string }) {
  const api = apiCatalog.find((item) => item.id === slug)!;
  return (
    <ProductLayout
      key={api.id}
      eyebrow={`API Store · ${api.name} · ${api.group === "document" ? apiStore.priceLabel : "Gratis"}`}
      title={api.title}
      description={api.description}
      actions={<>
        <PlatformLink href={api.platformUrl}>Coba di platform</PlatformLink>
        {api.group === "document" ? <QuoteLink api={api} /> :
          <a href={api.docsUrl} className="text-sm font-semibold text-primary hover:underline">Baca dokumentasi →</a>}
      </>}
    >
      <Integration api={api} />
      {api.group === "document" && <>
        <Result api={api} />
        <Cost api={api} />
      </>}
      <Limits api={api} />
      {api.group === "document" && (
        <section aria-labelledby="questions-title" className="max-w-4xl">
          <h2 id="questions-title" className={`${heading} mb-6`}>Pertanyaan tentang {api.name}</h2>
          <FaqList items={extractions[api.id].questions} />
        </section>
      )}
      <nav aria-label="API terkait">
        <h2 className="text-xl font-bold">API terkait</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {apiCatalog.filter((item) => api.related.includes(item.id)).map((item) => (
            <a key={item.id} href={item.path} className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-primary hover:border-primary/50">
              {item.name}<ArrowRight size={15} aria-hidden="true" />
            </a>
          ))}
        </div>
      </nav>
    </ProductLayout>
  );
}
