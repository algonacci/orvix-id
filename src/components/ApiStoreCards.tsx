import { ArrowRight, FileText, IdCard, ScanLine } from "lucide-react";
import { Link } from "react-router-dom";
import { apiBasePath, dataApis, documentApis, type DocumentApi } from "@/data/products";
import { apiStorePricing, formatIdr, formatNumber } from "@/data/pricing";

const icons = { "ktp-ocr": IdCard, "npwp-ocr": ScanLine, "cv-extractor": FileText } satisfies Record<DocumentApi["id"], typeof IdCard>;
const card = "group flex min-w-0 flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors hover:border-primary/50 hover:bg-primary/[0.04] focus-visible:outline-primary";

export function DocumentCards() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {documentApis.map((api) => {
        const Icon = icons[api.id];
        return (
          <Link key={api.id} to={api.path} className={card}>
            <div className="flex items-center justify-between text-primary">
              <Icon size={24} aria-hidden="true" />
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </div>
            <h3 className="mt-5 text-xl font-bold">{api.name}</h3>
            <p className="mb-6 mt-3 text-sm leading-6 text-text-secondary">{api.description}</p>
            <p className="mt-auto border-t border-white/10 pt-4 text-sm text-text-secondary">
              <strong className="text-lg text-primary">{formatIdr(api.priceIdr)}</strong> per ekstraksi berhasil
            </p>
          </Link>
        );
      })}
    </div>
  );
}

export function DataCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {dataApis.map((api) => (
        <Link key={api.id} to={api.path} className={card}>
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-xl font-bold">{api.name}</h3>
            <ArrowRight size={18} className="shrink-0 text-primary transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </div>
          <p className="mb-5 mt-3 text-sm leading-6 text-text-secondary">{api.description}</p>
          <div className="mt-auto flex flex-wrap items-baseline gap-x-3 gap-y-2 text-xs">
            <span className="font-semibold text-emerald-200">Gratis</span>
            <code className="text-text-secondary [overflow-wrap:anywhere]">{api.method} {apiBasePath}{api.endpoint}</code>
          </div>
          {api.sharedQuota && <p className="mt-3 text-xs leading-5 text-text-secondary">
            Kuota bersama rumah sakit dan perguruan tinggi sebesar {formatNumber(apiStorePricing.sharedDirectoryCalls)} panggilan per organisasi dalam {apiStorePricing.directoryWindowHours} jam berjalan.
          </p>}
        </Link>
      ))}
    </div>
  );
}
