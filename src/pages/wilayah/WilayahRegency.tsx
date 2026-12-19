import { Link, useParams } from "react-router-dom";
import metaData from "@/data/wilayah/meta.json";
import { WILAYAH_BASE_PATH, provincePath, regencyApiId, regencyPath, regencySeo } from "@/data/wilayah/seo.mjs";
import type { WilayahMeta } from "@/data/wilayah/types";
import ProductLayout from "@/pages/products/ProductLayout";
import NotFound from "../NotFound";
import { PageLoading, WilayahApiSection, WilayahAttribution } from "./WilayahShared";
import { useProvinceData } from "./useProvinceData";

const meta = metaData as unknown as WilayahMeta;

export default function WilayahRegency() {
  const { province: provinceSlug, regency: regencySlug } = useParams();
  const { loading, data: province } = useProvinceData(provinceSlug);
  if (loading) return <PageLoading />;
  if (!province) return <NotFound />;
  const regency = province.regencies.find((item) => item.slug === regencySlug);
  if (!regency) return <NotFound />;

  const path = regencyPath(province, regency);
  const parentPath = provincePath(province);
  const capitalText = regency.capital || "Belum tercantum di snapshot";
  return (
    <ProductLayout
      eyebrow={`Wilayah · ${regency.type === "kota" ? "Kota" : "Kabupaten"} · Kode ${regency.code}`}
      title={regency.name}
      description={`${regency.name} berada di Provinsi ${province.name} dengan kode wilayah ${regency.code}. Berikut ${regency.districts.length} kecamatan beserta kode wilayah dan kode posnya.`}
      seo={regencySeo(regency, province)}
      breadcrumb={[
        { name: "Beranda", path: "/" },
        { name: "Wilayah", path: WILAYAH_BASE_PATH },
        { name: province.name, path: parentPath },
        { name: regency.name, path },
      ]}
    >
      <section aria-label="Ringkasan kabupaten/kota" className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
        <dl className="grid gap-5 sm:grid-cols-3">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Kode wilayah</dt>
            <dd className="mt-2 text-2xl font-bold text-foreground"><code data-page-code>{regency.code}</code></dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Provinsi induk</dt>
            <dd className="mt-2 text-lg font-bold text-foreground">
              <Link to={parentPath} className="text-primary hover:underline">{province.name}</Link>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Ibukota</dt>
            <dd className="mt-2 text-lg font-bold text-foreground">{capitalText}</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="kecamatan-title">
        <h2 id="kecamatan-title" className="text-2xl font-bold leading-tight text-foreground sm:text-3xl">
          Daftar {regency.districts.length} kecamatan di {regency.name}
        </h2>
        <ul className="mt-8 divide-y divide-white/10 rounded-2xl border border-white/10">
          {regency.districts.map((district) => (
            <li key={district.code} data-kode={district.code} className="grid gap-2 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-6 sm:px-5">
              <div className="min-w-0">
                <span data-row-name className="font-semibold text-foreground">{district.name}</span>
                <code data-row-code className="ml-2 text-sm text-primary">{district.code}</code>
              </div>
              <div data-postal-codes className="min-w-0 text-sm leading-7 text-text-secondary [overflow-wrap:anywhere]">
                <span className="text-text-muted">Kode pos: </span>
                {district.postalCodes.length ? district.postalCodes.join(", ") : "Belum ada data kode pos"}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <WilayahApiSection
        endpoint={`/regions/regencies/${regencyApiId(regency)}/districts`}
        caption={`Contoh memuat daftar kecamatan di ${regency.name} dengan ID kabupaten/kota ${regencyApiId(regency)}.`}
      />
      <WilayahAttribution meta={meta} />
    </ProductLayout>
  );
}
