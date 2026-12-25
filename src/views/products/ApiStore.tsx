import { DataCards, DocumentCards } from "@/components/ApiStoreCards";
import { apiStorePrivacyPath } from "@/data/siteContent";
import { apiStorePricing } from "@/data/pricing";
import { useContent } from "@/i18n/content";
import { LocalLink, rich, withLocale } from "@/i18n/locale";
import ProductLayout, { PlatformLink } from "./ProductLayout";

const ApiStore = () => {
  const { apiStore: t, api: { store } } = useContent();
  return (
  <ProductLayout
    eyebrow="API Store"
    title={t.title}
    description={rich(store.description)}
    actions={<>
      <PlatformLink href={store.platformUrl}>{t.tryPlatform}</PlatformLink>
      <a href={store.docsUrl} className="text-sm font-semibold text-primary hover:underline">{t.docs}</a>
    </>}
  >
    <section aria-labelledby="document-title">
      <h2 id="document-title" className="text-3xl font-bold">{t.documentTitle}</h2>
      <p className="mb-7 mt-3 text-text-secondary">{t.documentCopy} <LocalLink to={apiStorePrivacyPath} className="font-semibold text-primary underline underline-offset-4">{t.privacyLink}</LocalLink></p>
      <DocumentCards />
    </section>
    <section aria-labelledby="data-title">
      <h2 id="data-title" className="text-3xl font-bold">{t.dataTitle}</h2>
      <p className="mb-7 mt-3 text-text-secondary">{t.dataCopy}</p>
      <DataCards />
    </section>
    <section aria-labelledby="auth-title" className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <h2 id="auth-title" className="text-2xl font-bold">{t.authTitle}</h2>
      <div className="mt-4 max-w-3xl space-y-4 leading-relaxed text-text-secondary [overflow-wrap:anywhere]">
        <p>{t.authScope(<code>api_store:all</code>)}</p>
        <p>{t.authKey(<code>ORVIX_API_KEY</code>, <code>Authorization: Bearer $ORVIX_API_KEY</code>, <code>data</code>, <code>meta</code>, <code>error.code</code>, <code>error.type</code>)}</p>
        <p>{t.authLimits(apiStorePricing.requestsPerMinute.document, apiStorePricing.requestsPerMinute.data, <code>Retry-After</code>)}</p>
      </div>
    </section>
  </ProductLayout>
  );
};

export default withLocale(ApiStore);
