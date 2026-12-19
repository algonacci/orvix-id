import { Link } from "react-router-dom";
import { CodeExample } from "@/pages/products/ProductLayout";
import { WILAYAH_API_PATH, attributionText } from "@/data/wilayah/seo.mjs";
import type { WilayahMeta } from "@/data/wilayah/types";
import { curlExample } from "./helpers";

export function WilayahApiSection({ endpoint, caption }: { endpoint: string; caption: string }) {
  return (
    <section aria-labelledby="wilayah-api-title" className="grid items-start gap-7 lg:grid-cols-2 lg:gap-12">
      <div className="min-w-0 space-y-4 leading-7 text-text-secondary [overflow-wrap:anywhere]">
        <h2 id="wilayah-api-title" className="text-2xl font-bold leading-tight text-foreground sm:text-3xl">
          Ambil data ini lewat API Regional Indonesia
        </h2>
        <p>{caption}</p>
        <p>
          Buat API key proyek dengan scope <code>regions:read</code>. Kirim header <code>Authorization: Bearer $ORVIX_API_KEY</code>.
          Lihat daftar endpoint, ID wilayah, dan pencarian kode pos di halaman{" "}
          <Link to={WILAYAH_API_PATH} className="font-semibold text-primary underline underline-offset-4">API Regional Indonesia</Link>.
        </p>
        <Link to={WILAYAH_API_PATH} className="inline-block text-sm font-semibold text-primary hover:underline">
          Buka halaman API Regional Indonesia →
        </Link>
      </div>
      <CodeExample label="Contoh request · curl" code={curlExample(endpoint)} />
    </section>
  );
}

export function WilayahAttribution({ meta }: { meta: WilayahMeta }) {
  return (
    <section aria-labelledby="wilayah-source-title" data-wilayah-attribution className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <h2 id="wilayah-source-title" className="text-xl font-bold text-foreground">Sumber data</h2>
      <p className="mt-3 max-w-4xl text-sm leading-7 text-text-secondary [overflow-wrap:anywhere]">{attributionText(meta)}</p>
    </section>
  );
}

export function PageLoading() {
  return <div role="status" aria-busy="true" className="min-h-screen" />;
}
