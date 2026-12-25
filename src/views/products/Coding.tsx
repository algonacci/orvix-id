import { codingEndpoint, codingKeyEnv, codingPluginCommands } from "@/data/products";
import { useContent } from "@/i18n/content";
import { withLocale } from "@/i18n/locale";
import ProductLayout, { CodeExample, PlatformLink } from "./ProductLayout";

const Coding = () => {
  const { coding: t, format, plans: { codingPlan, pricingCopy }, products: { codingIntro, codingSetup } } = useContent();
  const scope = <code className="text-foreground">coding:invoke</code>;
  return (
  <ProductLayout title={t.title} description={codingIntro} actions={<PlatformLink href={codingSetup.url}>{t.open}</PlatformLink>}>
    <section aria-labelledby="plan-title" className="grid gap-8 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8 md:grid-cols-2">
      <div><h2 id="plan-title" className="text-3xl font-bold">{codingPlan.name}</h2><p className="mt-4 text-3xl font-extrabold">{format.idr(codingPlan.priceIdr)} <span className="text-base font-normal text-text-muted">/ {format.validity(codingPlan.validityDays)}</span></p><p className="mt-4 font-semibold">{t.forCoding(format.tokens(codingPlan.tokens))}</p><p className="mt-4 text-sm leading-relaxed text-text-secondary">{codingPlan.audience}</p></div>
      <div className="rounded-2xl bg-white/[0.04] p-6"><h3 className="text-lg font-bold">{t.endpointTitle}</h3><p className="mt-4 text-sm leading-relaxed text-text-secondary">{t.endpointCopy(<code className="text-foreground">{codingEndpoint}</code>, scope)}</p><div className="mt-6"><PlatformLink href={codingPlan.platformUrl}>{t.choose}</PlatformLink></div></div>
    </section>
    <section aria-labelledby="plugins-title">
      <h2 id="plugins-title" className="text-3xl font-bold">{t.pluginsTitle}</h2>
      <p className="mt-4 max-w-3xl leading-relaxed text-text-secondary">{t.pluginsCopy}</p>
      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        {codingPluginCommands.map((plugin) => <CodeExample key={plugin.name} label={plugin.name} code={plugin.command} />)}
      </div>
    </section>
    <section aria-labelledby="setup-title" className="max-w-3xl">
      <h2 id="setup-title" className="text-3xl font-bold">{t.setupTitle}</h2>
      <ol className="mt-6 list-decimal space-y-5 pl-6 leading-relaxed text-text-secondary">
        <li>{t.stepBuy((label) => <a href={codingSetup.url} className="font-semibold text-primary underline underline-offset-4">{label}</a>)}</li>
        <li>{t.stepKey(scope)}</li>
      </ol>
      <div className="mt-5"><CodeExample label="Terminal" code={codingKeyEnv} /></div>
      <ol start={3} className="mt-5 list-decimal space-y-5 pl-6 leading-relaxed text-text-secondary">
        <li>{t.stepPlugin}</li>
      </ol>
    </section>
    <p className="border-t border-white/10 pt-6 text-sm text-text-secondary">{pricingCopy.footnote}</p>
  </ProductLayout>
  );
};

export default withLocale(Coding);
