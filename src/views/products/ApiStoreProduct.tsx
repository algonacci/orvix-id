import { ArrowRight, MessageCircle } from "lucide-react";
import { FaqList } from "@/components/FaqSection";
import { requestExamples } from "@/data/apiExamples";
import { apiStorePricing as limits } from "@/data/pricing";
import { apiBasePath, type DocumentApi, type StoreApi } from "@/data/products";
import { apiStorePrivacyPath, whatsappText } from "@/data/siteContent";
import { useContent } from "@/i18n/content";
import { LocalLink, rich, withLocale } from "@/i18n/locale";
import ProductLayout, { CodeExample, PlatformLink } from "./ProductLayout";

const columns = "grid items-start gap-7 lg:grid-cols-2 lg:gap-12";
const copy = "min-w-0 space-y-4 leading-7 text-text-secondary [overflow-wrap:anywhere]";
const heading = "text-2xl font-bold leading-tight text-foreground sm:text-3xl sm:leading-9";

function QuoteLink({ api }: { api: DocumentApi }) {
  const { apiProduct: t, whatsapp } = useContent();
  return (
    <a href={whatsappText(whatsapp.quote(api.name))} target="_blank" rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-xl border border-primary/40 px-4 py-3 text-sm font-semibold text-primary hover:bg-primary/10">
      <MessageCircle size={17} className="shrink-0" aria-hidden="true" />
      <span className="text-balance">{t.quote}</span>
    </a>
  );
}

function Integration({ api }: { api: StoreApi }) {
  const { apiProduct: t, api: { extractions } } = useContent();
  const examples = requestExamples(api);
  return (
    <section className={columns}>
      <div className={copy}>
        <h2 className={heading}>{t.howTitle(api.name)}</h2>
        <p><code className="text-sm text-primary">{api.method} {apiBasePath}{api.endpoint}</code></p>
        <p>{t.keyCopy(<code>{api.scope}</code>, <code>api_store:all</code>, <code>ORVIX_API_KEY</code>)}</p>
        {api.group === "document" ? (
          <p>{t.uploadCopy(Boolean(extractions[api.id].image), limits.maxUploadMb, <code>multipart/form-data</code>, <code>file</code>, limits.timeoutSeconds)}</p>
        ) : (
          <>
            <p>{rich(api.usage)}</p>
            {api.disclaimer && <p className="border-l-2 border-primary/60 pl-4">{rich(api.disclaimer)}</p>}
            <p className="text-sm"><strong>{t.source}</strong><br />{rich(api.source)}</p>
            {api.id === "regional-indonesia" && (
              <p><LocalLink to="/wilayah" className="font-semibold text-primary underline underline-offset-4">{t.wilayah}</LocalLink></p>
            )}
            {api.id === "national-holidays" && (
              <p><LocalLink to="/libur-nasional/2027" className="font-semibold text-primary underline underline-offset-4">{t.holidays}</LocalLink></p>
            )}
            {api.id === "nik-parser-indonesia" && (
              <p><LocalLink to="/cek-nik" className="font-semibold text-primary underline underline-offset-4">{t.cekNik}</LocalLink></p>
            )}
            {api.id === "kbli-indonesia" && (
              <p><LocalLink to="/kbli" className="font-semibold text-primary underline underline-offset-4">{t.kbli}</LocalLink></p>
            )}
          </>
        )}
        <a href={api.docsUrl} className="inline-block font-semibold text-primary underline underline-offset-4">{t.docs(api.name)}</a>
      </div>
      <div className="min-w-0 space-y-3">
        <CodeExample label={t.exampleRequest} code={examples.curl} />
        {examples.javascript && <>
          <details className="rounded-2xl border border-white/10 bg-white/[0.03]">
            <summary className="cursor-pointer px-5 py-4 text-sm font-semibold">JavaScript (Node.js)</summary>
            <CodeExample language="javascript" label="JavaScript" code={examples.javascript} />
          </details>
          <details className="rounded-2xl border border-white/10 bg-white/[0.03]">
            <summary className="cursor-pointer px-5 py-4 text-sm font-semibold">Python (requests)</summary>
            <CodeExample language="python" label="Python" code={examples.python} />
          </details>
        </>}
      </div>
    </section>
  );
}

function Result({ api }: { api: DocumentApi }) {
  const { apiProduct: t, api: { extractions } } = useContent();
  const extraction = extractions[api.id];
  return (
    <section className={columns}>
      <div className={copy}>
        <h2 className={heading}>{t.resultTitle}</h2>
        <p>{rich(extraction.fields)}</p>
        {!extraction.image && <p>{t.cvNote(<code>needs_review</code>, <code>data.text</code>)}</p>}
        {extraction.image && <>
          <h3 className="pt-2 text-lg font-bold text-foreground">{t.reviewTitle}</h3>
          <p>{t.reviewCopy(<code>needs_review</code>, <code>true</code>)}</p>
          <ul className="space-y-3 text-sm leading-6">
            <li><code className="text-primary">warnings</code> {t.warnings}</li>
            <li><code className="text-primary">koreksi</code> {t.corrections(extraction.image.corrections)}</li>
            <li><code className="text-primary">referensi</code> {t.references}</li>
          </ul>
        </>}
        <p className="border-l-2 border-primary/60 pl-4">{rich(extraction.disclaimer)}</p>
      </div>
      <CodeExample language="json" label={t.responseLabel} code={JSON.stringify({ data: extraction.result }, null, 2)} />
    </section>
  );
}

function Cost({ api }: { api: DocumentApi }) {
  const { apiProduct: t, format, api: { store } } = useContent();
  return (
    <section className={`${columns} rounded-3xl border border-primary/25 bg-primary/[0.035] p-6 sm:p-8`}>
      <div className={copy}>
        <h2 className={heading}>{t.costTitle(api.name)}</h2>
        <p><strong className="text-primary">{store.priceLabel}.</strong> {t.costCopy}</p>
        <p>{t.balanceCopy(<code>402 insufficient_balance</code>)}</p>
      </div>
      <div>
        <h3 className="font-bold">{t.exampleTitle}</h3>
        <dl className="mb-6 mt-3 divide-y divide-white/10">
          {limits.exampleVolumes.map((volume) => (
            <div key={volume} className="flex flex-wrap items-baseline justify-between gap-2 py-4">
              <dt className="text-sm text-text-secondary">{t.documents(format.number(volume))}</dt>
              <dd className="text-xl font-bold">{format.idr(volume * api.priceIdr)}</dd>
            </div>
          ))}
        </dl>
        <QuoteLink api={api} />
      </div>
    </section>
  );
}

function Limits({ api }: { api: StoreApi }) {
  const { apiProduct: t, format, api: { extractions } } = useContent();
  const image = api.group === "document" && extractions[api.id].image;
  const retry = <code>Retry-After</code>;
  return (
    <section className="border-y border-white/10 py-8">
      <h2 className={heading}>{t.limitsTitle(api.group === "document")}</h2>
      <div className="mt-6 grid gap-6 text-sm leading-7 text-text-secondary [overflow-wrap:anywhere] md:grid-cols-2">
        <p><strong className="text-foreground">{t.defaultLimitTitle}</strong><br />
          {t.defaultLimit(api.requestsPerMinute, api.group === "document", retry)}</p>
        {api.group === "data" && (api.sharedQuota ? (
          <p><strong className="text-foreground">{t.sharedTitle}</strong><br />
            {t.shared(format.number(limits.sharedDirectoryCalls), limits.directoryWindowHours, <code>429 daily_limit_exceeded</code>)}</p>
        ) : (
          <p><strong className="text-foreground">{t.freeTitle}</strong><br />
            {t.free}</p>
        ))}
        {api.group === "document" && <p><strong className="text-foreground">{t.privacyTitle}</strong><br />
          {t.privacy(Boolean(image))}<LocalLink to={apiStorePrivacyPath} className="font-semibold text-primary underline underline-offset-4">{t.privacyLink}</LocalLink></p>}
        {image && <>
          <p><strong className="text-foreground">{t.rejectedTitle}</strong><br />
            {t.rejected(limits.rejectedImagesPerHour, <code>{image.rejection}</code>, <code>unreadable_image</code>, <code>429 too_many_rejected_images</code>, retry)}</p>
          <p><strong className="text-foreground">{t.concurrentTitle}</strong><br />
            {t.concurrent(limits.concurrentImages, <code>429 too_many_concurrent_requests</code>, retry)}</p>
        </>}
      </div>
    </section>
  );
}

function ApiStoreProduct({ slug }: { slug: string }) {
  const { apiProduct: t, api: { catalog, extractions, store } } = useContent();
  const api = catalog.find((item) => item.id === slug)!;
  return (
    <ProductLayout
      key={api.id}
      eyebrow={`API Store · ${api.name} · ${api.group === "document" ? store.priceLabel : t.free_}`}
      title={api.title}
      description={rich(api.description)}
      actions={<>
        <PlatformLink href={api.platformUrl}>{t.tryPlatform}</PlatformLink>
        {api.group === "document" ? <QuoteLink api={api} /> :
          <a href={api.docsUrl} className="text-sm font-semibold text-primary hover:underline">{t.readDocs}</a>}
      </>}
    >
      <Integration api={api} />
      {api.group === "document" && <>
        <Result api={api} />
        <Cost api={api} />
      </>}
      <Limits api={api} />
      {api.group === "document" && (
        <section aria-labelledby="questions-title" className="max-w-4xl">
          <h2 id="questions-title" className={`${heading} mb-6`}>{t.questionsTitle(api.name)}</h2>
          <FaqList items={extractions[api.id].questions} />
        </section>
      )}
      <nav aria-label={t.related}>
        <h2 className="text-xl font-bold">{t.related}</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {catalog.filter((item) => api.related.includes(item.id)).map((item) => (
            <LocalLink key={item.id} to={item.path} className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-primary hover:border-primary/50">
              {item.name}<ArrowRight size={15} aria-hidden="true" />
            </LocalLink>
          ))}
        </div>
      </nav>
    </ProductLayout>
  );
}

export default withLocale(ApiStoreProduct);
