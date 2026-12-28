import { NIK_API_PATH, NIK_BLOG_PATH } from "@/data/holidays/seo.mjs";
import ProductLayout, { CodeExample } from "@/views/products/ProductLayout";
import { cekNikBreadcrumb } from "@/views/holidays/helpers";

const DISCLAIMER = "Parser hanya memeriksa struktur. Layanan ini tidak menghubungi Dukcapil, memverifikasi identitas atau kepemilikan NIK, maupun melakukan KYC.";

const curl = `curl -X POST "https://api.orvix.id/v1/nik/parse" \\
  -H "Authorization: Bearer $ORVIX_API_KEY" \\
  -H "Content-Type: application/json" \\
  --data "{\\"nik\\":\\"$NIK\\"}"`;

export default function CekNik() {
  return (
    <ProductLayout
      eyebrow="Alat lokal di browser"
      title="Cek struktur NIK 16 digit"
      description="Masukkan NIK untuk membaca kode wilayah, perkiraan tanggal lahir, dan jenis kelamin. Pemeriksaan berjalan di browser. Nomor tidak dikirim ke server."
      breadcrumb={cekNikBreadcrumb}
    >
      <section aria-labelledby="privasi-atas" className="rounded-3xl border border-primary/25 bg-primary/[0.035] p-6 sm:p-8">
        <h2 id="privasi-atas" className="text-xl font-bold text-foreground">Privasi dan batas alat ini</h2>
        <p className="mt-3 leading-7 text-text-secondary">
          NIK yang Anda ketik diproses di perangkat ini. Halaman tidak mengirim nomor ke server, tidak menulisnya ke penyimpanan browser, dan tidak menaruhnya di alamat URL.
        </p>
        <p className="mt-3 leading-7 text-text-secondary">{DISCLAIMER}</p>
      </section>

      <section aria-labelledby="form-title">
        <h2 id="form-title" className="text-2xl font-bold text-foreground">Masukkan NIK</h2>
        <form data-cek-nik-form className="mt-6 max-w-xl space-y-4" action="/cek-nik" method="post" autoComplete="off">
          <div>
            <label htmlFor="nik-input" className="block text-sm font-semibold text-foreground">NIK 16 digit</label>
            <input
              id="nik-input"
              data-cek-nik-input
              name="nik"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              maxLength={19}
              className="mt-2 min-h-12 w-full rounded-xl border border-white/15 bg-background px-4 text-base text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-600"
              placeholder="16 digit angka"
            />
          </div>
          <button
            type="submit"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-600"
          >
            Periksa struktur
          </button>
        </form>
        <div data-cek-nik-status className="mt-4 text-sm text-text-secondary" role="status" aria-live="polite">
          Belum ada NIK yang diperiksa.
        </div>
        <div data-cek-nik-result className="mt-6" hidden></div>
      </section>

      <section aria-labelledby="api-nik-title" className="grid items-start gap-7 lg:grid-cols-2 lg:gap-12">
        <div className="min-w-0 space-y-4 leading-7 text-text-secondary [overflow-wrap:anywhere]">
          <h2 id="api-nik-title" className="text-2xl font-bold leading-tight text-foreground sm:text-3xl sm:leading-9">
            Lanjutkan di API jika perlu dipanggil dari server
          </h2>
          <p>
            Kirim NIK lewat body JSON, jangan lewat URL. Contoh di bawah memakai variabel <code>$NIK</code>.
          </p>
          <p>{DISCLAIMER}</p>
          <p>
            <a href={NIK_API_PATH} className="font-semibold text-primary underline underline-offset-4">API NIK Parser Indonesia</a>
            {" · "}
            <a href={NIK_BLOG_PATH} className="font-semibold text-primary underline underline-offset-4">Arti NIK KTP</a>
          </p>
        </div>
        <CodeExample label="Contoh request · curl" code={curl} />
      </section>

      <section aria-labelledby="privasi-bawah" className="rounded-3xl border border-white/10 p-6 sm:p-8">
        <h2 id="privasi-bawah" className="text-xl font-bold text-foreground">Yang tidak dilakukan halaman ini</h2>
        <p className="mt-3 leading-7 text-text-secondary">{DISCLAIMER}</p>
        <p className="mt-3 leading-7 text-text-secondary">
          Tahun lahir hanya perkiraan karena NIK menyimpan dua digit tahun. Cocokkan dengan dokumen lain jika aplikasi Anda membutuhkan usia.
        </p>
      </section>
    </ProductLayout>
  );
}
