import { loadHolidaySnapshot } from "../../../scripts/holidays-data.mjs";
import { HOLIDAYS_API_PATH, HOLIDAYS_BLOG_PATH, holidaysYearPath } from "@/data/holidays/seo.mjs";
import ProductLayout from "@/views/products/ProductLayout";
import { holidaysIndexBreadcrumb } from "./helpers";
import { sourceLine, type HolidayYear } from "@/lib/holidays";

const snapshot = loadHolidaySnapshot();

export default function HolidaysIndex() {
  const years = snapshot.meta.years as number[];
  return (
    <ProductLayout
      eyebrow="Data publik Indonesia"
      title="Hari libur nasional dan cuti bersama"
      description="Daftar tanggal libur nasional dan cuti bersama yang sudah ditetapkan SKB 3 Menteri. Pilih tahun untuk melihat tabel per bulan, rentetan libur, dan contoh request API."
      breadcrumb={holidaysIndexBreadcrumb}
    >
      <section aria-labelledby="tahun-title">
        <h2 id="tahun-title" className="text-2xl font-bold leading-tight text-foreground sm:text-3xl sm:leading-9">
          Tahun yang sudah diverifikasi
        </h2>
        <p className="mt-3 max-w-3xl leading-7 text-text-secondary">
          Setiap tahun di bawah memakai lampiran SKB yang diakses pada {snapshot.meta.accessed}. Tanggal tidak diambil dari kalender tidak resmi.
        </p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {years.map((year) => {
            const data = snapshot.years[year] as HolidayYear;
            const libur = data.days.filter((day) => day.kind === "libur_nasional").length;
            const cuti = data.days.filter((day) => day.kind === "cuti_bersama").length;
            return (
              <li key={year} className="rounded-2xl border border-white/10 p-5">
                <a href={holidaysYearPath(year)} className="text-2xl font-bold text-foreground hover:text-primary">
                  {year}
                </a>
                <p className="mt-3 text-sm leading-6 text-text-secondary">{sourceLine(data.source)}</p>
                <p className="mt-3 text-sm text-text-secondary">
                  {libur} tanggal libur nasional dan {cuti} tanggal cuti bersama pada lampiran SKB.
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="api-libur-title" className="grid items-start gap-7 lg:grid-cols-2 lg:gap-12">
        <div className="min-w-0 space-y-4 leading-7 text-text-secondary">
          <h2 id="api-libur-title" className="text-2xl font-bold leading-tight text-foreground sm:text-3xl sm:leading-9">
            Ambil daftar yang sama lewat API
          </h2>
          <p>
            API National Holidays memakai scope <code>holidays:read</code>. Filter <code>kind=cuti_bersama</code> atau <code>kind=libur_nasional</code> jika aplikasi perlu memisahkan keduanya.
          </p>
          <p>
            <a href={HOLIDAYS_API_PATH} className="font-semibold text-primary underline underline-offset-4">Halaman API Hari Libur Nasional</a>
            {" · "}
            <a href={HOLIDAYS_BLOG_PATH} className="font-semibold text-primary underline underline-offset-4">Panduan API kalender libur</a>
          </p>
        </div>
      </section>
    </ProductLayout>
  );
}
