import { OMNIFLOW_MODULES } from "@/data/banks/seo.mjs";
import { CodeExample } from "@/views/products/ProductLayout";
import { snapshot } from "./helpers";

export const link = "font-semibold text-primary underline underline-offset-4";
export const heading = "text-2xl font-bold leading-tight text-foreground sm:text-3xl sm:leading-9";

export function BankSource() {
  const { codes, bic } = snapshot.source;
  return (
    <section aria-labelledby="sumber-title" className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <h2 id="sumber-title" className="text-xl font-bold text-foreground">Sumber data</h2>
      <p className="mt-3 max-w-4xl text-sm leading-7 text-text-secondary [overflow-wrap:anywhere]">
        Kode 3 digit dari {codes.publisher}, <a href={codes.url} className={link}>{codes.title}</a>. BIC dari {bic.publisher}, <a href={bic.url} className={link}>{bic.title}</a>. Dicocokkan pada 28 Desember 2026. {snapshot.note}
      </p>
    </section>
  );
}

export function BankDevelopers({ code, name }: { code: string; name: string }) {
  return (
    <section aria-labelledby="developer-title" className="grid items-start gap-7 lg:grid-cols-2 lg:gap-12">
      <div className="min-w-0 space-y-4 leading-7 text-text-secondary">
        <h2 id="developer-title" className={heading}>Menyimpan kode bank di aplikasi</h2>
        <p>Simpan kode sebagai teks. Jika disimpan sebagai angka, {code} berubah menjadi {Number(code)} dan nol di depannya hilang.</p>
        <p>
          Untuk formulir pendaftaran bisnis, Anda juga bisa membaca kartu lewat <a href="/api-store/npwp-ocr" className={link}>API NPWP OCR</a> dan mencari kode usaha lewat <a href="/api-store/kbli-indonesia" className={link}>API KBLI 2025</a>. Pilihan lain ada di <a href="/api-store" className={link}>API Store</a>.
        </p>
      </div>
      <CodeExample language="json" label="Contoh · JSON" code={JSON.stringify({ bank_code: code, bank_name: name, account_number: "0123456789" }, null, 2)} />
    </section>
  );
}

export function BcaReconciliation() {
  return (
    <section aria-labelledby="rekonsiliasi-title" className="rounded-3xl border border-primary/25 bg-primary/[0.035] p-6 sm:p-8">
      <h2 id="rekonsiliasi-title" className="text-xl font-bold text-foreground">Masih mencocokkan mutasi BCA satu per satu?</h2>
      <p className="mt-3 max-w-3xl leading-7 text-text-secondary">
        Omniflow Analytics membaca mutasi rekening BCA dan mencocokkannya dengan catatan pembayaran. Penjualan dari kasir dan toko online bisa dilihat di dasbor yang sama.
      </p>
      <a href={`${OMNIFLOW_MODULES}/analytics`} data-track-cta="omniflow_analytics" className="mt-4 inline-block font-semibold text-primary underline underline-offset-4">Lihat Omniflow Analytics</a>
    </section>
  );
}
