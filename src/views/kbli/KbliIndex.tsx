import { loadKbli } from "../../../scripts/directory-data.mjs";
import { OMNIFLOW_MODULES } from "@/data/banks/seo.mjs";
import { KBLI_API_PATH, KBLI_BLOG_PATH, KBLI_PATH, kbliTopics } from "@/data/kbli/seo.mjs";
import { heading, link } from "@/views/banks/BankShared";
import ProductLayout, { CodeExample } from "@/views/products/ProductLayout";

const { meta, codes, titles } = loadKbli();
const count = (value: number) => value.toLocaleString("id-ID");
type Division = { code: string; title: string };

export const kbliBreadcrumb = [
  { name: "Beranda", path: "/" },
  { name: "KBLI 2025", path: KBLI_PATH },
];

const curl = `curl "https://api.orvix.id/v1/kbli/codes?q=apotek&level=5" \\
  -H "Authorization: Bearer $ORVIX_API_KEY"`;

export default function KbliIndex() {
  return (
    <ProductLayout
      eyebrow="Data publik Indonesia"
      title="Cari kode KBLI 2025"
      description={`Ketik kegiatan usaha Anda untuk menemukan kode 5 digitnya. Data memuat ${count(codes.length)} kode kelompok dari publikasi BPS.`}
      breadcrumb={kbliBreadcrumb}
    >
      <section aria-labelledby="cari-title">
        <h2 id="cari-title" className={heading}>Cari dari nama kegiatan</h2>
        <div className="mt-6 max-w-xl">
          <label htmlFor="cari-kbli" className="block text-sm font-semibold text-foreground">Kegiatan usaha atau kode</label>
          <input id="cari-kbli" data-kbli-search type="search" autoComplete="off" placeholder="Misalnya: roti, apotek, atau 47721" className="mt-2 min-h-12 w-full rounded-xl border border-white/15 bg-background px-4 text-base text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-600" />
          <p data-kbli-status role="status" className="mt-3 text-sm leading-6 text-text-secondary">BPS memakai istilah baku. Kalau “warung” kosong, coba “penyediaan makanan”.</p>
        </div>
        <ul data-kbli-results className="mt-4 max-w-3xl divide-y divide-white/10" hidden></ul>
      </section>

      <section aria-labelledby="populer-title">
        <h2 id="populer-title" className={heading}>Kode KBLI menurut bidang usaha</h2>
        <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-3 text-sm">
          {kbliTopics.map(({ id, name }) => <li key={id}><a href={`#${id}`} className={link}>{name}</a></li>)}
        </ul>
        <div className="mt-10 grid gap-x-12 gap-y-12 lg:grid-cols-2">
          {kbliTopics.map(({ id, name, codes: wanted, module: [slug, label, use] }) => (
            <div key={id} id={id} className="scroll-mt-24">
              <h3 className="text-xl font-bold text-foreground">KBLI {name.toLowerCase()}</h3>
              <ul className="mt-4 divide-y divide-white/10 border-y border-white/10">
                {wanted.map((code) => (
                  <li key={code} data-kbli-code={code} className="flex gap-5 py-3 text-sm leading-6">
                    <span className="font-mono text-base text-primary">{code}</span>
                    <span className="text-text-secondary">{titles.get(code)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm leading-6 text-text-secondary"><a href={`${OMNIFLOW_MODULES}/${slug}`} data-track-cta={`omniflow_${slug}`} className={link}>Omniflow {label}</a> membantu {use}.</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="kategori-title">
        <h2 id="kategori-title" className={heading}>Kategori A sampai V</h2>
        <p className="mt-3 max-w-3xl leading-7 text-text-secondary">Huruf menunjukkan kategori, dan dua digit pertama menunjukkan golongan pokok. Buka kategori untuk melihat isinya.</p>
        <div className="mt-6 border-b border-white/10">
          {meta.categories.map(({ code, title, divisions, total }: { code: string; title: string; divisions: Division[]; total: number }) => (
            <details key={code} className="border-t border-white/10">
              <summary className="cursor-pointer py-4 font-semibold text-foreground hover:text-primary">{code}. {title} <span className="font-normal text-text-muted">({count(total)} kode)</span></summary>
              <ul className="space-y-2 pb-5 pl-5 text-sm leading-6 text-text-secondary">
                {divisions.map((division) => <li key={division.code}><span className="font-mono text-primary">{division.code}</span> {division.title}</li>)}
              </ul>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="api-kbli-title" className="grid items-start gap-7 lg:grid-cols-2 lg:gap-12">
        <div className="min-w-0 space-y-4 leading-7 text-text-secondary">
          <h2 id="api-kbli-title" className={heading}>Pakai data yang sama di aplikasi</h2>
          <p>API KBLI 2025 gratis dengan API key proyek dan scope <code>kbli:read</code>. Simpan kolom versi bersama kodenya, karena sebagian nomor KBLI 2020 dipakai lagi untuk usaha lain.</p>
          <p><a href={KBLI_API_PATH} className={link}>Buka API KBLI 2025</a>{" · "}<a href={KBLI_BLOG_PATH} className={link}>Perbedaan KBLI 2020 dan 2025</a></p>
        </div>
        <CodeExample label="Contoh request · curl" code={curl} />
      </section>

      <section aria-labelledby="sumber-title" className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
        <h2 id="sumber-title" className="text-xl font-bold text-foreground">Sumber dan batas data</h2>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-text-secondary [overflow-wrap:anywhere]">
          {meta.source.publisher}, <a href={meta.source.url} className={link}>{meta.source.title}</a>, {meta.source.regulation}. Berkas diambil pada 29 September 2026. Halaman ini membantu mencari kode dan tidak menilai izin usaha Anda. Pastikan pilihan akhirnya di <a href="https://oss.go.id/id/kbli" className={link}>OSS</a> sebelum mendaftar.
        </p>
      </section>
    </ProductLayout>
  );
}
