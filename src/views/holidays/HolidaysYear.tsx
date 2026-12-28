import { loadHolidaySnapshot } from "../../../scripts/holidays-data.mjs";
import { HOLIDAYS_API_PATH, HOLIDAYS_BLOG_PATH, holidaysIndexPath } from "@/data/holidays/seo.mjs";
import ProductLayout, { CodeExample } from "@/views/products/ProductLayout";
import { daysByMonth, formatHolidayDate, holidayCurl, kindLabel, longWeekends, sourceLine, type HolidayYear } from "@/lib/holidays";
import { holidaysYearBreadcrumb } from "./helpers";

const snapshot = loadHolidaySnapshot();

export default function HolidaysYear({ year }: { year: number }) {
  const data = snapshot.years[year] as HolidayYear;
  const months = daysByMonth(data.days);
  const ranges = longWeekends(year, data.days);
  const libur = data.days.filter((day) => day.kind === "libur_nasional");
  const cuti = data.days.filter((day) => day.kind === "cuti_bersama");

  return (
    <ProductLayout
      eyebrow="Data publik Indonesia"
      title={`Hari libur nasional dan cuti bersama ${year}`}
      description={`Tabel tanggal menurut lampiran SKB 3 Menteri untuk tahun ${year}. Rentetan libur dihitung dari tanggal itu ditambah Sabtu dan Minggu.`}
      breadcrumb={holidaysYearBreadcrumb(year)}
    >
      <section aria-labelledby="sumber-title" className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
        <h2 id="sumber-title" className="text-xl font-bold text-foreground">Sumber SKB 3 Menteri</h2>
        <p className="mt-3 max-w-4xl leading-7 text-text-secondary">{sourceLine(data.source)}</p>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-text-secondary">{data.source.note}</p>
        <ul className="mt-4 space-y-2 text-sm">
          {data.source.urls.map((url) => (
            <li key={url}>
              <a href={url} className="break-all font-semibold text-primary underline underline-offset-4" rel="noopener noreferrer">{url}</a>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-text-muted">Diakses {data.source.accessed}.</p>
      </section>

      <section aria-labelledby="ringkas-title" className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 p-5">
          <h2 id="ringkas-title" className="text-lg font-bold text-foreground">Libur nasional</h2>
          <p className="mt-2 text-sm leading-6 text-text-secondary">{libur.length} tanggal pada lampiran SKB.</p>
        </div>
        <div className="rounded-2xl border border-white/10 p-5">
          <h2 className="text-lg font-bold text-foreground">Cuti bersama</h2>
          <p className="mt-2 text-sm leading-6 text-text-secondary">{cuti.length} tanggal pada lampiran SKB.</p>
        </div>
      </section>

      {months.map((group) => (
        <section key={group.month} aria-labelledby={`bulan-${group.month}`}>
          <h2 id={`bulan-${group.month}`} className="text-2xl font-bold text-foreground">{group.name} {year}</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-sm">
              <caption className="sr-only">Hari libur dan cuti bersama {group.name} {year}</caption>
              <thead>
                <tr className="border-b border-white/10 text-text-muted">
                  <th scope="col" className="py-3 pr-4 font-semibold">Tanggal</th>
                  <th scope="col" className="py-3 pr-4 font-semibold">Hari</th>
                  <th scope="col" className="py-3 pr-4 font-semibold">Jenis</th>
                  <th scope="col" className="py-3 font-semibold">Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {group.items.map((item) => (
                  <tr key={`${item.date}-${item.kind}`} data-holiday-date={item.date} data-holiday-kind={item.kind} className="border-b border-white/10 align-top">
                    <td className="py-3 pr-4 text-foreground">{formatHolidayDate(item.date)}</td>
                    <td className="py-3 pr-4 text-text-secondary">{item.weekday}</td>
                    <td className="py-3 pr-4 text-text-secondary">{kindLabel(item.kind)}</td>
                    <td className="py-3 text-text-secondary">{item.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      <section aria-labelledby="rentetan-title">
        <h2 id="rentetan-title" className="text-2xl font-bold text-foreground">Rentetan libur {year}</h2>
        <p className="mt-3 max-w-3xl leading-7 text-text-secondary">
          Daftar ini dihitung dari tanggal SKB ditambah Sabtu dan Minggu. Rentetan dimuat jika ada minimal tiga hari berturut-turut tanpa hari kerja biasa.
        </p>
        {ranges.length === 0 ? (
          <p className="mt-4 text-text-secondary">Tidak ada rentetan tiga hari atau lebih pada tahun ini.</p>
        ) : (
          <ul className="mt-6 space-y-4">
            {ranges.map((range) => (
              <li key={`${range.start}-${range.end}`} data-long-weekend={`${range.start}/${range.end}`} className="rounded-2xl border border-white/10 p-5">
                <p className="font-semibold text-foreground">
                  {formatHolidayDate(range.start)} sampai {formatHolidayDate(range.end)} ({range.length} hari)
                </p>
                {range.labels.length > 0 && (
                  <ul className="mt-3 space-y-1 text-sm leading-6 text-text-secondary">
                    {range.labels.map((label) => <li key={label}>{label}</li>)}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="api-tahun-title" className="grid items-start gap-7 lg:grid-cols-2 lg:gap-12">
        <div className="min-w-0 space-y-4 leading-7 text-text-secondary [overflow-wrap:anywhere]">
          <h2 id="api-tahun-title" className="text-2xl font-bold leading-tight text-foreground sm:text-3xl sm:leading-9">
            Contoh request cuti bersama {year}
          </h2>
          <p>
            Panggil <code>GET /holidays?year={year}&amp;kind=cuti_bersama</code> dengan scope <code>holidays:read</code>.
          </p>
          <p>
            <a href={HOLIDAYS_API_PATH} className="font-semibold text-primary underline underline-offset-4">API Hari Libur Nasional</a>
            {" · "}
            <a href={HOLIDAYS_BLOG_PATH} className="font-semibold text-primary underline underline-offset-4">Artikel API kalender libur</a>
            {" · "}
            <a href={holidaysIndexPath} className="font-semibold text-primary underline underline-offset-4">Indeks tahun lain</a>
          </p>
        </div>
        <CodeExample label="Contoh request · curl" code={holidayCurl(year)} />
      </section>
    </ProductLayout>
  );
}
