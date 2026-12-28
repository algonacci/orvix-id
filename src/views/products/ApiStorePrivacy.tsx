import type { ReactNode } from "react";
import { MessageCircle } from "lucide-react";
import { apiStorePrivacyPath, whatsappDisplay } from "@/data/siteContent";
import { useContent } from "@/i18n/content";
import { LocalLink, pathFor, rich, useLocale, withLocale } from "@/i18n/locale";
import ProductLayout from "./ProductLayout";

const heading = "text-2xl font-bold leading-tight text-foreground sm:text-3xl";

function Part({ id, title, children }: { id: string; title: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="max-w-3xl">
      <h2 id={id} className={heading}>{title}</h2>
      <div className="mt-5 space-y-4 leading-7 text-text-secondary [overflow-wrap:anywhere]">{children}</div>
    </section>
  );
}

function ApiStorePrivacy() {
  const { privacy: t, whatsapp } = useContent();
  const page = pathFor(apiStorePrivacyPath, useLocale()).href;
  const [home, store, privacy] = t.breadcrumb;
  return (
    <ProductLayout
      eyebrow={t.eyebrow}
      title={t.title}
      description={rich(t.description)}
      breadcrumb={[{ name: home, path: "/" }, { name: store, path: "/api-store" }, { name: privacy, path: apiStorePrivacyPath }]}
    >
      <Part id="cakupan" title={t.scopeTitle}>
        <p>{t.scope((label) => <LocalLink to="/api-store" className="font-semibold text-primary underline underline-offset-4">{label}</LocalLink>)}</p>
        <p className="border-l-2 border-primary/60 pl-4"><strong className="text-foreground">{t.notGatewayTitle}</strong>{t.notGateway}</p>
      </Part>

      <Part id="peran" title={t.rolesTitle}>
        <p>{rich(t.rolesIntro)}</p>
        <ul className="list-disc space-y-3 pl-6">
          <li><strong className="text-foreground">{t.controllerTitle}</strong>{t.controller}</li>
          <li><strong className="text-foreground">{t.processorTitle}</strong>{t.processor}</li>
        </ul>
      </Part>

      <Part id="alur" title={t.flowTitle}>
        <ol className="space-y-4">
          {t.steps.map(([title, body], index) => (
            <li key={title} className="flex gap-4">
              <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full border border-primary/40 text-sm font-semibold text-primary">{index + 1}</span>
              <p><strong className="text-foreground">{title}.</strong> {body}</p>
            </li>
          ))}
        </ol>
        <p>{t.retention}</p>
      </Part>

      <Part id="disimpan" title={t.storedTitle}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <h3 className="font-bold text-foreground">{t.stored}</h3>
            <p className="mt-2 text-sm leading-6">{t.storedCopy}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <h3 className="font-bold text-foreground">{t.notStored}</h3>
            <p className="mt-2 text-sm leading-6">{rich(t.notStoredCopy)}</p>
          </div>
        </div>
        <p>{t.resend}</p>
      </Part>

      <Part id="hak" title={rich(t.rightsTitle)}>
        <p>{t.rightsIntro}</p>
        <ul className="list-disc space-y-2 pl-6">
          {t.rights.map((right) => <li key={right}>{right}</li>)}
        </ul>
        <p><strong className="text-foreground">{t.whereTitle}</strong>{t.where}</p>
      </Part>

      <Part id="website" title={t.siteTitle}>
        <p>{t.measurement}</p>
        <p>{t.cookies}</p>
        <p><a href="https://tools.google.com/dlpage/gaoptout" className="font-semibold text-primary underline underline-offset-4">{t.optOut}</a></p>
        <p>{t.attribution}</p>
      </Part>

      <Part id="kontak" title={t.contactTitle}>
        <p>{t.contact(whatsappDisplay)}</p>
        <a href={whatsapp.link(whatsapp.topic(page))} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-primary/40 px-4 py-3 text-sm font-semibold text-primary hover:bg-primary/10">
          <MessageCircle size={17} className="shrink-0" aria-hidden="true" />
          {t.ask}
        </a>
      </Part>
    </ProductLayout>
  );
}

export default withLocale(ApiStorePrivacy);
