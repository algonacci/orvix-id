import BlogGuides from "@/components/BlogGuides";
import { gatewayExamples, gatewayIntegration, gatewayLinks, openRouterFacts } from "@/data/products";
import { modelFamilies } from "@/data/pricing";
import { useContent } from "@/i18n/content";
import { LocalLink, useLocale, withLocale } from "@/i18n/locale";
import ProductLayout, { CodeExample, ComparisonTable, PlatformLink } from "./ProductLayout";

const AiGateway = () => {
  const { common, gateway: t, plans: { pricingCopy }, products: { gatewayFaqs, gatewayFeatures, gatewayPlans } } = useContent();
  const locale = useLocale();
  const amount = (value: number, digits = 0) => value.toLocaleString(locale === "en" ? "en-US" : "id-ID", { minimumFractionDigits: digits });
  const textLink = "font-semibold text-primary underline underline-offset-4";
  const docsLink = (href: string, label: string) => <a className="font-semibold text-primary underline underline-offset-4" href={href}>{label}</a>;
  return (
  <ProductLayout title={t.title} description={t.description} actions={<><PlatformLink href={gatewayLinks.apiKeys}>{t.createKey}</PlatformLink><a href={gatewayIntegration.quickstartUrl} className="text-sm font-semibold text-primary hover:underline">{t.quickstart}</a></>}>
    <section aria-labelledby="integration-title">
      <h2 id="integration-title" className="text-3xl font-bold">{t.startTitle}</h2>
      <p className="mt-4 max-w-3xl leading-relaxed text-text-secondary">{t.startCopy(<code className="break-all text-sm font-semibold text-foreground">{gatewayIntegration.baseUrl}</code>, <code>{gatewayIntegration.model}</code>)}</p>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-text-secondary">{t.startNote(<code>openai</code>, <code>ORVIX_API_KEY</code>)}</p>
      <div className="mt-8 grid min-w-0 gap-6 lg:grid-cols-2">
        <CodeExample label="curl · Chat Completions" code={gatewayExamples.curl} />
        <CodeExample language="javascript" label="JavaScript · OpenAI SDK" code={gatewayExamples.javascript} />
      </div>
      <p className="mt-4 text-sm text-text-secondary">{t.docsLinks(docsLink(gatewayIntegration.quickstartUrl, "Quickstart"), docsLink(gatewayIntegration.modelsDocsUrl, t.modelsDocs))}</p>
    </section>

    <section aria-labelledby="routing-title">
      <h2 id="routing-title" className="text-3xl font-bold">{t.routingTitle}</h2>
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {gatewayFeatures.map((feature) => <article key={feature.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"><h3 className="text-lg font-bold">{feature.title}</h3><p className="mt-3 text-sm leading-relaxed text-text-secondary">{feature.description}</p></article>)}
      </div>
      <div className="mt-6 space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-sm leading-relaxed text-text-secondary">
        <p><strong className="text-foreground">{t.failoverTitle}</strong> {t.failoverCopy(<code>{gatewayIntegration.model}</code>)}</p>
        <p><strong className="text-foreground">{t.idTitle}</strong> {t.idCopy(<code>orvix/</code>)}</p>
      </div>
    </section>

    <section aria-labelledby="models-title">
      <h2 id="models-title" className="text-3xl font-bold">{t.familiesTitle}</h2>
      <p className="mt-4 text-text-secondary">{t.familiesCopy}</p>
      <div className="mt-7 grid gap-6 md:grid-cols-2">
        {Object.entries(modelFamilies).map(([kind, families]) => <div key={kind} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"><h3 className="font-bold">{kind === "text" ? t.text : t.image}</h3><ul className="mt-4 flex flex-wrap gap-2">{families.map((family) => <li key={family} className="rounded-lg bg-white/[0.04] px-3 py-2 text-sm text-foreground">{family}</li>)}</ul></div>)}
      </div>
      <p className="mt-6 text-sm leading-relaxed text-text-secondary">{pricingCopy.tokenRate} <LocalLink to="/harga" className="font-semibold text-primary underline underline-offset-4">{t.compare}</LocalLink>.</p>
      <div className="mt-6 flex flex-wrap gap-4"><PlatformLink href={gatewayLinks.models}>{t.catalog}</PlatformLink><PlatformLink href={gatewayLinks.playground}>{t.playground}</PlatformLink></div>
    </section>

    <section aria-labelledby="plans-title">
      <h2 id="plans-title" className="text-3xl font-bold">{t.plansTitle}</h2>
      <p className="mt-4 max-w-3xl leading-relaxed text-text-secondary">{t.plansCopy}</p>
      <ComparisonTable caption={t.plansTitle} columns={t.plansColumns} rows={gatewayPlans.map((plan) => [<LocalLink to={plan.path} suffix={common.inIndonesian} className={textLink}>{plan.name}</LocalLink>, plan.price, plan.quota, plan.fit])} />
      <p className="mt-5 text-sm leading-relaxed text-text-secondary">{pricingCopy.footnote} <LocalLink to="/harga" className={textLink}>{t.plansMore}</LocalLink>.</p>
    </section>

    <section aria-labelledby="versus-title">
      <h2 id="versus-title" className="text-3xl font-bold">{t.versusTitle}</h2>
      <p className="mt-4 max-w-3xl leading-relaxed text-text-secondary">{t.versusCopy}</p>
      <ComparisonTable caption={t.versusTitle} columns={t.versusColumns} rows={t.versusRows({ percent: amount(openRouterFacts.cardFeePercent), minimum: `US$${amount(openRouterFacts.cardFeeMinUsd, 2)}` })} />
      <p className="mt-5 text-sm leading-relaxed text-text-secondary">{t.versusSource(docsLink(openRouterFacts.faqUrl, t.versusFaq), docsLink(openRouterFacts.pricingUrl, t.versusPricing))}</p>
      <p className="mt-3 text-sm"><LocalLink to="/blog/alternatif-openrouter" className={textLink}>{t.versusMore}</LocalLink></p>
    </section>
    <BlogGuides />
    <section aria-labelledby="service-faq-title" className="bg-background text-foreground">
      <div>
        <h2 id="service-faq-title" className="text-3xl font-bold">{t.faqTitle}</h2>
        <div className="mt-6 space-y-5">
          {gatewayFaqs.map(({ question, answer }) => (
            <div key={question}>
              <h3 className="text-lg font-semibold">{question}</h3>
              <p className="mt-2 leading-relaxed text-text-secondary">{answer}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section aria-labelledby="tools-title">
      <h2 id="tools-title" className="text-2xl font-bold">{t.toolsTitle}</h2>
      <p className="mt-3 max-w-3xl leading-relaxed text-text-secondary">{t.toolsCopy}</p>
      <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
        {t.tools.map((tool) => <li key={tool.path}><LocalLink to={tool.path} suffix={common.inIndonesian} className={textLink}>{tool.label}</LocalLink></li>)}
      </ul>
    </section>
  </ProductLayout>
  );
};

export default withLocale(AiGateway);
