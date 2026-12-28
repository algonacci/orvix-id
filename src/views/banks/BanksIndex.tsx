import { bankPath } from "@/data/banks/seo.mjs";
import ProductLayout from "@/views/products/ProductLayout";
import { BankDevelopers, BankSource, BcaReconciliation, heading } from "./BankShared";
import { bankByBic, banks, banksBreadcrumb, featured } from "./helpers";

const slugByBic = new Map(featured.map(({ bic, slug }) => [bic, slug]));

export default function BanksIndex() {
  return (
    <ProductLayout
      eyebrow="Data publik Indonesia"
      title="Kode bank transfer dan SWIFT di Indonesia"
      description="Cari kode 3 digit untuk transfer antarbank atau BIC untuk kiriman dari luar negeri."
      breadcrumb={banksBreadcrumb}
    >
      <section aria-labelledby="sering-title">
        <h2 id="sering-title" className={heading}>Kode bank yang paling sering dicari</h2>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {featured.map(({ slug, short, bic }) => (
            <li key={slug}>
              <a href={bankPath(slug)} className="block rounded-2xl border border-white/10 p-5 transition-colors hover:border-cyan-400">
                <span className="block font-semibold text-foreground">{short}</span>
                <span className="mt-2 block text-3xl font-bold text-primary">{bankByBic(bic).code}</span>
                <span className="mt-2 block text-sm text-text-secondary">{bic}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="daftar-title">
        <h2 id="daftar-title" className={heading}>Daftar kode {banks.length} bank</h2>
        <div className="mt-6 max-w-xl">
          <label htmlFor="cari-bank" className="block text-sm font-semibold text-foreground">Cari nama bank atau kode</label>
          <input id="cari-bank" data-bank-search type="search" autoComplete="off" placeholder="Misalnya: jago, 542, atau jatim" className="mt-2 min-h-12 w-full rounded-xl border border-white/15 bg-background px-4 text-base text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-600" />
          <p data-bank-status role="status" className="mt-3 text-sm text-text-secondary">Menampilkan {banks.length} bank.</p>
        </div>
        <table className="mt-6 w-full border-collapse text-left text-sm leading-6">
          <thead>
            <tr className="border-b border-white/20 align-bottom">
              <th scope="col" className="py-3 pr-4 font-bold text-foreground">Bank</th>
              <th scope="col" className="py-3 pr-4 font-bold text-foreground">Kode</th>
              <th scope="col" className="py-3 font-bold text-foreground">BIC</th>
            </tr>
          </thead>
          <tbody>
            {banks.map(({ code, bic, name, alias }) => (
              <tr key={bic} data-bank={`${code} ${bic} ${name} ${alias ?? ""}`.toLowerCase()} className="border-b border-white/10 align-top">
                <th scope="row" className="py-3 pr-4 font-semibold text-foreground">
                  {slugByBic.has(bic) ? <a href={bankPath(slugByBic.get(bic))} className="text-primary underline underline-offset-4">{name}</a> : name}
                </th>
                <td className="py-3 pr-4 font-mono text-base text-foreground">{code}</td>
                <td className="py-3 font-mono text-text-secondary">{bic}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="beda-title">
        <h2 id="beda-title" className={heading}>Kapan memakai kode bank, kapan memakai SWIFT</h2>
        <dl className="mt-6 max-w-3xl divide-y divide-white/10 border-y border-white/10">
          <div className="py-5"><dt className="font-bold text-foreground">Kode bank 3 digit</dt><dd className="mt-1 leading-7 text-text-secondary">Diketik sebelum nomor rekening saat transfer ke bank lain lewat ATM. Di aplikasi mobile banking, Anda biasanya cukup memilih nama banknya.</dd></div>
          <div className="py-5"><dt className="font-bold text-foreground">BIC atau kode SWIFT</dt><dd className="mt-1 leading-7 text-text-secondary">Diminta saat menerima uang dari luar negeri. Untuk bank di luar lima bank teratas, tanyakan dulu ke bank Anda. BIC di daftar Bank Indonesia dipakai di sistem pembayaran dalam negeri, dan tidak semua bank menerima kiriman luar negeri dengan kode itu.</dd></div>
        </dl>
      </section>

      <BcaReconciliation />
      <BankDevelopers code="014" name="Bank Central Asia" />
      <BankSource />
    </ProductLayout>
  );
}
