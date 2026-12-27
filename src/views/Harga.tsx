import { DocumentCards } from "@/components/ApiStoreCards";
import { apiStorePricing, uncensoredTerms } from "@/data/pricing";
import { codingPlugins } from "@/data/products";
import { uncensoredPlanPath } from "@/data/siteContent";
import { FaqList } from "@/components/FaqSection";
import { useContent } from "@/i18n/content";
import { LocalLink, withLocale } from "@/i18n/locale";
import ProductLayout, { PlatformLink } from "./products/ProductLayout";

const Harga = () => {
  const { format, pricing: t, plans: { aiPlan, aiPlanModelFamilies, codingPlan, imageCredits, pricingCopy, pricingGroups, tokenPlans, uncensoredPlans }, products: { billing }, site: { pricingFaqs } } = useContent();
  const { idr, number, tokens, validity } = format;
  return (
  <ProductLayout title={t.title} description={t.description} actions={<PlatformLink href={billing.platformUrl}>{t.topUp(billing.paymentMethod)}</PlatformLink>}>
    <section aria-labelledby="token-title">
      <p className="text-sm font-semibold text-primary">{pricingCopy.currency}</p>
      <h2 id="token-title" className="mt-3 text-3xl font-bold">{pricingGroups.find((group) => group.id === "token")?.title}</h2>
      <p className="mt-4 max-w-3xl leading-relaxed text-text-secondary">{t.tokenIntro} {pricingCopy.tokenRate}</p>
      <p className="mt-3 text-sm leading-relaxed text-text-secondary">{t.tokenVariants}</p>
      <LocalLink className="mt-4 inline-block font-semibold text-primary hover:underline" to="/token-plan">{t.compareVariants}</LocalLink>
      <h3 className="mt-6 text-xl font-semibold">{t.cheapTitle}</h3>
      <p className="mt-2 max-w-3xl leading-relaxed text-text-secondary">
        {t.cheapCopy(tokenPlans[0].name, idr(tokenPlans[0].priceIdr), tokens(tokenPlans[0].tokens), validity(tokenPlans[0].validityDays))}
      </p>
      <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {tokenPlans.map((plan) => (
          <article key={plan.id} className="flex flex-col rounded-3xl border border-white/10 bg-white/[0.03] p-6">
            <h3 className="text-xl font-bold">{plan.name}</h3>
            <p className="mt-3 text-3xl font-extrabold tracking-tight">{idr(plan.priceIdr)}</p>
            <p className="mt-4 text-sm leading-relaxed text-text-secondary">{plan.audience}</p>
            <ul className="my-6 space-y-3">
              {plan.variants.map((variant) => (
                <li key={variant.id} className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                  <p className="text-xs font-medium text-text-muted">{variant.id === "expiring" ? t.expiring : t.noExpiry}</p>
                  <p className="mt-2 font-semibold">{tokens(variant.tokens)}</p>
                  <p className="mt-1 text-sm text-text-secondary">{t.term(variant)}</p>
                </li>
              ))}
              {!plan.variants.some((variant) => variant.id === "no-expiry") && <li className="px-1 text-xs leading-relaxed text-text-muted">{t.noExpiryMissing}</li>}
            </ul>
            <div className="mt-auto"><PlatformLink href={plan.platformUrl}>{t.choose(plan.name)}</PlatformLink></div>
          </article>
        ))}
      </div>
    </section>

    <section aria-labelledby="ai-title" className="rounded-3xl border border-cyan-300/30 bg-white/[0.03] p-6 sm:p-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <p className="text-sm font-semibold text-primary">{aiPlan.tagline}</p>
          <h2 id="ai-title" className="mt-3 text-3xl font-bold">{aiPlan.name}</h2>
          <p className="mt-4 text-3xl font-extrabold">{idr(aiPlan.priceIdr)} <span className="text-base font-normal text-text-muted">/ {validity(aiPlan.validityDays)}</span></p>
          <p className="mt-4 leading-relaxed text-text-secondary">{aiPlan.audience}</p>
          <div className="mt-6"><LocalLink to="/ai-plan" className="inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-cyan-300">{t.chooseAiPlan}</LocalLink></div>
        </div>
        <div className="rounded-2xl bg-white/[0.04] p-6">
          <h3 className="text-lg font-bold">{t.fairUseTitle}</h3>
          <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-relaxed text-text-secondary">
            {t.fairUse(number(aiPlan.fairUse.requestsPerMinute), number(aiPlan.fairUse.concurrentRequests), tokens(aiPlan.fairUse.dailyTokens), number(aiPlan.fairUse.cachedTokenPercent)).map((line) => <li key={line}>{line}</li>)}
          </ul>
          <p className="mt-5 text-sm leading-relaxed text-text-secondary">{t.lineup(aiPlanModelFamilies.join(", "), aiPlan.lineupNote)}</p>
        </div>
      </div>
    </section>

    <div className="grid gap-6 md:grid-cols-2">
      <section aria-labelledby="coding-title" className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
        <h2 id="coding-title" className="text-2xl font-bold">{codingPlan.name}</h2>
        <p className="mt-4 text-3xl font-extrabold">{idr(codingPlan.priceIdr)} <span className="text-base font-normal text-text-muted">/ {validity(codingPlan.validityDays)}</span></p>
        <p className="mt-4 font-semibold">{t.forCoding(tokens(codingPlan.tokens))}</p>
        <p className="mt-3 text-sm leading-relaxed text-text-secondary">{codingPlan.audience} {t.pluginsFor(codingPlugins.join(", "))}</p>
        <div className="mt-6"><PlatformLink href={codingPlan.platformUrl}>{t.chooseCoding}</PlatformLink></div>
      </section>
      <section aria-labelledby="image-title" className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
        <h2 id="image-title" className="text-2xl font-bold">{imageCredits.name}</h2>
        <p className="mt-4 text-3xl font-extrabold">{idr(imageCredits.priceIdr)}</p>
        <p className="mt-4 font-semibold">{t.creditsValidity(format.credits(imageCredits.credits), validity(imageCredits.validityDays))}</p>
        <p className="mt-3 text-sm leading-relaxed text-text-secondary">{imageCredits.audience}</p>
        <div className="mt-6"><PlatformLink href={imageCredits.platformUrl}>{t.buyImageCredits}</PlatformLink></div>
      </section>
    </div>

    <section aria-labelledby="uncensored-title" className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <h2 id="uncensored-title" className="text-2xl font-bold">Uncensored Plan</h2>
      <p className="mt-4 max-w-3xl leading-relaxed text-text-secondary">{t.uncensoredIntro}</p>
      <LocalLink className="mt-3 inline-block font-semibold text-primary hover:underline" to={uncensoredPlanPath}>{t.uncensoredMore}</LocalLink>
      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div>
          <ul className="space-y-3 text-sm">
            {uncensoredTerms.models.map(({ name, logo }) => (
              <li key={name} className="flex items-center gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white p-1.5">
                  <img src={logo} alt="" width={20} height={20} loading="lazy" className="size-full object-contain" />
                </span>
                {name}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-text-secondary">{t.uncensoredUsage(number(uncensoredTerms.cachedTokenPercent))}</p>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {uncensoredPlans.map((plan) => (
              <div key={plan.id} className="flex flex-col border-t border-white/10 pt-5">
                <h3 className="font-semibold">{plan.name}</h3>
                <p className="mt-2 text-3xl font-extrabold">{idr(plan.priceIdr)}</p>
                <p className="mb-5 mt-2 text-sm text-text-secondary">{t.uncensoredQuota(tokens(plan.tokens), validity(plan.validityDays))}</p>
                <div className="mt-auto"><PlatformLink href={plan.platformUrl}>{t.choose(tokens(plan.tokens))}</PlatformLink></div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-lg font-bold">{t.uncensoredRulesTitle}</h3>
          <p className="mt-3 text-sm leading-relaxed">{t.uncensoredRulesIntro}</p>
          <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-relaxed text-text-secondary">
            {t.uncensoredRules.map((rule) => <li key={rule}>{rule}</li>)}
          </ul>
          <p className="mt-4 text-sm leading-relaxed">{t.uncensoredConsequence}</p>
        </div>
      </div>
    </section>

    <p className="border-y border-white/10 py-5 text-sm leading-relaxed text-text-secondary">{pricingCopy.footnote}</p>

    <section aria-labelledby="api-store-title">
      <h2 id="api-store-title" className="text-3xl font-bold">API Store</h2>
      <p className="mb-7 mt-4 leading-relaxed text-text-secondary">
        {t.apiStoreCopy(apiStorePricing.lastVerified, (label) => <LocalLink className="text-primary underline underline-offset-4" to="/api-store">{label}</LocalLink>)}
      </p>
      <DocumentCards />
    </section>

    <section id="pertanyaan" aria-labelledby="faq-title" className="max-w-4xl">
      <h2 id="faq-title" className="text-3xl font-bold">{t.faqTitle}</h2>
      <div className="mt-8"><FaqList items={pricingFaqs} /></div>
    </section>
  </ProductLayout>
  );
};

export default withLocale(Harga);
