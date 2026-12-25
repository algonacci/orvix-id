import { useContent } from "@/i18n/content";
import { withLocale } from "@/i18n/locale";
import ProductLayout, { PlatformLink } from "./ProductLayout";

const Domain = () => {
  const { domain: t, format, products: { billing, domainContent } } = useContent();
  return (
  <ProductLayout title={t.title} description={domainContent.description} actions={<PlatformLink href={domainContent.platformUrl}>{t.search}</PlatformLink>}>
    <section aria-labelledby="tld-title">
      <h2 id="tld-title" className="text-3xl font-bold">{t.tldTitle}</h2>
      <p className="mt-4 leading-relaxed text-text-secondary">{t.tldCopy(format.number(domainContent.totalTlds))}</p>
      <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">{domainContent.tlds.map((tld) => <li key={tld} className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-6 text-center text-xl font-bold">{tld}</li>)}</ul>
    </section>
    <section aria-labelledby="balance-title" className="grid gap-8 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8 md:grid-cols-2">
      <div><h2 id="balance-title" className="text-2xl font-bold">{t.balanceTitle}</h2><p className="mt-4 leading-relaxed text-text-secondary">{billing.description}</p><div className="mt-6"><PlatformLink href={billing.platformUrl}>{t.openBalance}</PlatformLink></div></div>
      <div><h3 className="text-xl font-bold">{t.accountTitle}</h3><p className="mt-4 leading-relaxed text-text-secondary">{t.accountCopy}</p><p className="mt-4 text-sm leading-relaxed text-text-muted">{t.priceNote}</p><div className="mt-6"><PlatformLink href={domainContent.platformUrl}>{t.openDomain}</PlatformLink></div></div>
    </section>
  </ProductLayout>
  );
};

export default withLocale(Domain);
