import type { ReactNode } from "react";
import { BANKS_PATH, bankPath, OMNIFLOW_MODULES } from "@/data/banks/seo.mjs";
import ProductLayout from "@/views/products/ProductLayout";
import { BankDevelopers, BankSource, BcaReconciliation, heading, link } from "./BankShared";
import { bankBreadcrumb, bankByBic, featured, type FeaturedBank } from "./helpers";

const relatedCopy: Record<string, ReactNode> = {
  bri: "Bank Raya memakai kode sendiri walaupun berada dalam grup BRI. Rekening Bank Raya tidak bisa dituju dengan kode 002.",
  bca: "Rekening blu dibuka di Bank Digital BCA, jadi kodenya 501. BCA Syariah juga memakai kode sendiri.",
  mandiri: "Bank Mandiri Taspen adalah bank terpisah. Periksa nama bank di buku tabungan penerima sebelum memilih kode.",
  bni: "Hibank berada dalam grup BNI, tetapi rekeningnya memakai kode 553.",
  bsi: "Nama bank syariah sering tertukar. BSI memakai 451, sedangkan daftar lama yang masih memuat BRI Syariah menulis 422.",
};

export default function BankDetail({ bank }: { bank: FeaturedBank }) {
  const { slug, short, bic, related, swiftPage } = bank;
  const { code, name } = bankByBic(bic);
  const steps = [
    ["Lewat ATM bank lain", <>Pilih transfer ke bank lain, lalu ketik <strong className="text-foreground">{code}</strong> diikuti nomor rekening {short} tanpa spasi. Cocokkan nama penerima sebelum menekan ya.</>],
    ["Lewat mobile banking", <>Pilih {name} dari daftar bank tujuan. Kode {code} biasanya sudah terisi, termasuk untuk BI-FAST.</>],
    ["Dari luar negeri", <>Berikan kode SWIFT <strong className="text-foreground">{bic}</strong>, nomor rekening, dan nama yang sama persis dengan rekening. Formulir yang meminta 11 karakter diisi <strong className="text-foreground">{bic}XXX</strong>, dengan XXX sebagai penanda kantor pusat.</>],
  ] as const;
  return (
    <ProductLayout
      eyebrow="Kode bank Indonesia"
      title={`Kode bank ${short}: ${code}`}
      description={<>Kode bank {short} untuk transfer dari bank lain adalah {code}. Kode SWIFT {short} untuk menerima uang dari luar negeri adalah {bic}.</>}
      breadcrumb={bankBreadcrumb(bank)}
    >
      <section aria-labelledby="cara-title">
        <h2 id="cara-title" className={heading}>Cara memakai kode {short}</h2>
        <dl className="mt-6 max-w-3xl divide-y divide-white/10 border-y border-white/10">
          {steps.map(([title, text]) => (
            <div key={title} className="py-5">
              <dt className="font-bold text-foreground">{title}</dt>
              <dd className="mt-1 leading-7 text-text-secondary">{text}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 max-w-3xl leading-7 text-text-secondary">
          {swiftPage
            ? <>Kode SWIFT di atas juga tercantum di <a href={swiftPage} className={link}>halaman resmi {short} tentang kiriman masuk</a>.</>
            : <>Kode SWIFT di atas adalah BIC {short} di daftar Bank Indonesia. Untuk kiriman bernilai besar, minta {short} mengonfirmasinya dulu.</>}
        </p>
      </section>

      <section aria-labelledby="tertukar-title">
        <h2 id="tertukar-title" className={heading}>Kode yang sering tertukar dengan {short}</h2>
        <p className="mt-4 max-w-3xl leading-7 text-text-secondary">{relatedCopy[slug]}</p>
        <ul className="mt-6 max-w-3xl divide-y divide-white/10 border-y border-white/10">
          {[bic, ...related].map((item) => {
            const other = bankByBic(item);
            return (
              <li key={item} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4">
                <span className="font-semibold text-foreground">{other.name}</span>
                <span className="font-mono text-text-secondary"><span className="text-foreground">{other.code}</span> · {other.bic}</span>
              </li>
            );
          })}
        </ul>
      </section>

      {slug === "bca" ? <BcaReconciliation /> : (
        <section aria-labelledby="omniflow-title" className="rounded-3xl border border-primary/25 bg-primary/[0.035] p-6 sm:p-8">
          <h2 id="omniflow-title" className="text-xl font-bold text-foreground">Sering transfer untuk urusan kantor?</h2>
          <p className="mt-3 max-w-3xl leading-7 text-text-secondary">Catat pembayaran ke pemasok dan karyawan di buku besar, supaya saldo {short} bisa dibandingkan dengan laporan keuangan.</p>
          <a href={`${OMNIFLOW_MODULES}/accounting`} data-track-cta="omniflow_accounting" className="mt-4 inline-block font-semibold text-primary underline underline-offset-4">Lihat Omniflow Accounting</a>
        </section>
      )}

      <BankDevelopers code={code} name={name} />

      <nav aria-label="Kode bank lain">
        <h2 className="text-xl font-bold text-foreground">Kode bank lain</h2>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
          {featured.filter((item) => item.slug !== slug).map((item) => <li key={item.slug}><a href={bankPath(item.slug)} className={link}>{item.short} {bankByBic(item.bic).code}</a></li>)}
          <li><a href={BANKS_PATH} className={link}>Semua kode bank</a></li>
        </ul>
      </nav>
      <BankSource />
    </ProductLayout>
  );
}
