import { ArrowRight, FileText, IdCard, ScanLine } from "lucide-react";
import { apiBasePath, type DocumentApi } from "@/data/products";
import { apiStorePricing } from "@/data/pricing";
import { useContent } from "@/i18n/content";
import { LocalLink, rich } from "@/i18n/locale";

const icons = { "ktp-ocr": IdCard, "npwp-ocr": ScanLine, "cv-extractor": FileText } satisfies Record<DocumentApi["id"], typeof IdCard>;
const card = "group flex min-w-0 flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors hover:border-primary/50 hover:bg-primary/[0.04] focus-visible:outline-primary";

export function DocumentCards() {
  const { cards, format, api: { documentApis } } = useContent();
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {documentApis.map((api) => {
        const Icon = icons[api.id as DocumentApi["id"]];
        return (
          <LocalLink key={api.id} to={api.path} className={card}>
            <div className="flex items-center justify-between text-primary">
              <Icon size={24} aria-hidden="true" />
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </div>
            <h3 className="mt-5 text-xl font-bold">{api.name}</h3>
            <p className="mb-6 mt-3 text-sm leading-6 text-text-secondary">{rich(api.description)}</p>
            <p className="mt-auto border-t border-white/10 pt-4 text-sm text-text-secondary">
              <strong className="text-lg text-primary">{format.idr(api.priceIdr)}</strong> {cards.perExtraction}
            </p>
          </LocalLink>
        );
      })}
    </div>
  );
}

export function DataCards() {
  const { cards, format, api: { dataApis } } = useContent();
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {dataApis.map((api) => (
        <LocalLink key={api.id} to={api.path} className={card}>
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-xl font-bold">{api.name}</h3>
            <ArrowRight size={18} className="shrink-0 text-primary transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </div>
          <p className="mb-5 mt-3 text-sm leading-6 text-text-secondary">{rich(api.description)}</p>
          <div className="mt-auto flex flex-wrap items-baseline gap-x-3 gap-y-2 text-xs">
            <span className="font-semibold text-emerald-200">{cards.free}</span>
            <code className="text-text-secondary [overflow-wrap:anywhere]">{api.method} {apiBasePath}{api.endpoint}</code>
          </div>
          {api.group === "data" && api.sharedQuota && <p className="mt-3 text-xs leading-5 text-text-secondary">
            {cards.sharedQuota(format.number(apiStorePricing.sharedDirectoryCalls), apiStorePricing.directoryWindowHours)}
          </p>}
        </LocalLink>
      ))}
    </div>
  );
}
