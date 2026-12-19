import { Link, useParams } from "react-router-dom";
import metaData from "@/data/wilayah/meta.json";
import { WILAYAH_BASE_PATH, provincePath, provinceSeo } from "@/data/wilayah/seo.mjs";
import type { WilayahMeta } from "@/data/wilayah/types";
import ProductLayout from "@/pages/products/ProductLayout";
import NotFound from "../NotFound";
import { PageLoading, WilayahApiSection, WilayahAttribution } from "./WilayahShared";
import { useProvinceData } from "./useProvinceData";

const meta = metaData as unknown as WilayahMeta;

export default function WilayahProvince() {
  const { province: slug } = useParams();
  const { loading, data: province } = useProvinceData(slug);
  if (loading) return <PageLoading />;
  if (!province) return <NotFound />;

  const kabupatenCount = province.regencies.filter((regency) => regency.type === "kabupaten").length;
  const kotaCount = province.regencies.length - kabupatenCount;
  const path = provincePath(province);
  return (
    <ProductLayout
      eyebrow={`Wilayah · Provinsi · Kode ${province.code}`}
      title={`Provinsi ${province.name}`}
      description={`${province.regencies.length} kabupaten/kota di Provinsi ${province.name}, terdiri dari ${kabupatenCount} kabupaten dan ${kotaCount} kota. Pilih kabupaten atau kota untuk melihat daftar kecamatan dan kode posnya.`}
      seo={provinceSeo(province, province)}
      breadcrumb={[
        { name: "Beranda", path: "/" },
        { name: "Wilayah", path: WILAYAH_BASE_PATH },
        { name: province.name, path },
      ]}
    >
      <section aria-label="Ringkasan provinsi" className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
        <dl className="grid gap-5 sm:grid-cols-3">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Kode wilayah</dt>
            <dd className="mt-2 text-2xl font-bold text-foreground"><code data-page-code>{province.code}</code></dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Kabupaten</dt>
            <dd className="mt-2 text-2xl font-bold text-foreground">{kabupatenCount}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Kota</dt>
            <dd className="mt-2 text-2xl font-bold text-foreground">{kotaCount}</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="kabkota-title">
        <h2 id="kabkota-title" className="text-2xl font-bold leading-tight text-foreground sm:text-3xl">
          Daftar {province.regencies.length} kabupaten/kota di {province.name}
        </h2>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {province.regencies.map((regency) => (
            <li key={regency.code} data-kode={regency.code} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 rounded-xl border border-white/10 px-4 py-3">
              <Link to={`${path}/${regency.slug}`} className="font-semibold text-foreground hover:text-primary">
                {regency.name}
              </Link>
              <code data-row-code className="text-sm text-primary">{regency.code}</code>
            </li>
          ))}
        </ul>
      </section>

      <WilayahApiSection
        endpoint={`/regions/provinces/${province.code}/regencies`}
        caption={`Contoh memuat daftar kabupaten/kota di Provinsi ${province.name} dengan ID provinsi ${province.code}.`}
      />
      <WilayahAttribution meta={meta} />
    </ProductLayout>
  );
}
