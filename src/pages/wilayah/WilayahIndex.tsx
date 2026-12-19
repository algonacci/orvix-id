import { Link } from "react-router-dom";
import indexData from "@/data/wilayah/index.json";
import metaData from "@/data/wilayah/meta.json";
import { WILAYAH_BASE_PATH, wilayahIndexSeo } from "@/data/wilayah/seo.mjs";
import type { WilayahIndexData, WilayahMeta } from "@/data/wilayah/types";
import ProductLayout from "@/pages/products/ProductLayout";
import { WilayahApiSection, WilayahAttribution } from "./WilayahShared";
import { formatCount } from "./helpers";

const index = indexData as unknown as WilayahIndexData;
const meta = metaData as unknown as WilayahMeta;

const breadcrumb = [
  { name: "Beranda", path: "/" },
  { name: "Wilayah", path: WILAYAH_BASE_PATH },
];

export default function WilayahIndex() {
  const seo = wilayahIndexSeo(index);
  const regencyTotal = index.provinces.reduce((sum, province) => sum + province.regencyCount, 0);
  const districtTotal = index.provinces.reduce((sum, province) => sum + province.districtCount, 0);
  return (
    <ProductLayout
      eyebrow="Wilayah Indonesia"
      title="Wilayah Indonesia"
      description={`Daftar ${index.provinces.length} provinsi Indonesia beserta kabupaten/kota, kecamatan, kode wilayah, dan kode pos. Pilih provinsi untuk melihat wilayah di bawahnya.`}
      seo={seo}
      breadcrumb={breadcrumb}
    >
      <section aria-label="Ringkasan wilayah" className="grid gap-4 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:grid-cols-3 sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Provinsi</p>
          <p className="mt-2 text-3xl font-bold text-foreground">{formatCount(index.provinces.length)}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Kabupaten/kota</p>
          <p className="mt-2 text-3xl font-bold text-foreground">{formatCount(regencyTotal)}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Kecamatan</p>
          <p className="mt-2 text-3xl font-bold text-foreground">{formatCount(districtTotal)}</p>
        </div>
      </section>

      <section aria-labelledby="provinsi-title">
        <h2 id="provinsi-title" className="text-2xl font-bold leading-tight text-foreground sm:text-3xl">
          Daftar {index.provinces.length} provinsi di Indonesia
        </h2>
        <p className="mt-3 max-w-3xl leading-7 text-text-secondary">
          Setiap provinsi menaut ke daftar kabupaten/kota, lalu ke daftar kecamatan beserta kode posnya.
        </p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {index.provinces.map((province) => (
            <li key={province.code} data-kode={province.code} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 rounded-xl border border-white/10 px-4 py-3">
              <Link to={`${WILAYAH_BASE_PATH}/${province.slug}`} className="font-semibold text-foreground hover:text-primary">
                {province.name}
              </Link>
              <span className="flex items-center gap-3 text-sm text-text-secondary">
                <code data-row-code className="text-primary">{province.code}</code>
                <span>{province.kabupatenCount} kabupaten · {province.kotaCount} kota</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <WilayahApiSection
        endpoint="/regions/provinces"
        caption="Mulai dari daftar seluruh provinsi, lalu gunakan ID wilayah untuk menelusuri kabupaten/kota, kecamatan, dan kode pos."
      />
      <WilayahAttribution meta={meta} />
    </ProductLayout>
  );
}
