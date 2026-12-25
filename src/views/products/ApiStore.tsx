import { DataCards, DocumentCards } from "@/components/ApiStoreCards";
import { apiStore } from "@/data/products";
import { apiStorePrivacyPath } from "@/data/siteContent";
import { apiStorePricing } from "@/data/pricing";
import ProductLayout, { PlatformLink } from "./ProductLayout";

const ApiStore = () => (
  <ProductLayout
    eyebrow="API Store"
    title="API ekstraksi dokumen dan data Indonesia"
    description={apiStore.description}
    actions={<>
      <PlatformLink href={apiStore.platformUrl}>Coba di platform</PlatformLink>
      <a href={apiStore.docsUrl} className="text-sm font-semibold text-primary hover:underline">Dokumentasi API Store →</a>
    </>}
  >
    <section aria-labelledby="document-title">
      <h2 id="document-title" className="text-3xl font-bold">Ekstraksi dokumen</h2>
      <p className="mb-7 mt-3 text-text-secondary">Bayar dari saldo organisasi. Jika ekstraksi gagal, Orvix mengembalikan seluruh biaya. Isi dokumen tidak disimpan. <a href={apiStorePrivacyPath} className="font-semibold text-primary underline underline-offset-4">Baca privasi data API Store</a></p>
      <DocumentCards />
    </section>
    <section aria-labelledby="data-title">
      <h2 id="data-title" className="text-3xl font-bold">Data Indonesia</h2>
      <p className="mb-7 mt-3 text-text-secondary">Gunakan API berikut secara gratis dengan API key proyek Anda.</p>
      <DataCards />
    </section>
    <section aria-labelledby="auth-title" className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <h2 id="auth-title" className="text-2xl font-bold">Autentikasi request</h2>
      <div className="mt-4 max-w-3xl space-y-4 leading-relaxed text-text-secondary [overflow-wrap:anywhere]">
        <p>Buat API key proyek Orvix dengan scope yang tercantum di halaman produk. Scope <code>api_store:all</code> mencakup seluruh API Store. Akses AI, Coding, dan Domains memerlukan izin terpisah.</p>
        <p>Simpan key dalam variabel lingkungan <code>ORVIX_API_KEY</code> di server Anda. Kirim header <code>Authorization: Bearer $ORVIX_API_KEY</code>. Respons sukses berisi <code>data</code> dan <code>meta</code>. Saat gagal, periksa <code>error.code</code> atau <code>error.type</code> jika kode tidak tersedia.</p>
        <p>Per API key, batas bawaan per menit adalah {apiStorePricing.requestsPerMinute.document} permintaan ekstraksi dan {apiStorePricing.requestsPerMinute.data} permintaan data. Keduanya dihitung terpisah. Batas khusus pada key menggantikan nilai bawaan. Jika menerima HTTP 429 karena batas laju, tunggu sesuai jumlah detik di header <code>Retry-After</code>.</p>
      </div>
    </section>
  </ProductLayout>
);

export default ApiStore;
