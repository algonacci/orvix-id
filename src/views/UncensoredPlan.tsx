import { ArrowDown } from "lucide-react";
import { FaqList } from "@/components/FaqSection";
import { uncensoredTerms } from "@/data/pricing";
import { chatCurl, gatewayIntegration } from "@/data/products";
import { uncensoredTermsPath } from "@/data/siteContent";
import { useContent } from "@/i18n/content";
import { LocalLink, withLocale } from "@/i18n/locale";
import { CodeExample, PlatformLink } from "./products/ProductLayout";

const redacted = [["w-2/5", "w-1/4"], ["w-1/6", "w-1/2"], ["w-1/3", "w-1/5", "w-1/4"], ["w-3/5"]];

function Redacted({ bars }: { bars: string[] }) {
  return <div aria-hidden="true" className="flex gap-2.5">{bars.map((width) => <span key={width} className={`h-5 bg-white/[0.09] ${width}`} />)}</div>;
}

function ModelSheet() {
  const { uncensoredPlan: t } = useContent();
  return (
    <div className="space-y-4 border border-white/10 bg-background/70 p-5 sm:p-7">
      <Redacted bars={redacted[0]} />
      <ul aria-label={t.modelsLabel} className="space-y-4">
        {uncensoredTerms.models.map(({ id, name, logo }, index) => (
          <li key={id} className="space-y-4">
            <div className="flex items-center gap-4 bg-white p-3.5 text-[#0d0a0b]">
              <img src={logo} alt="" width={32} height={32} className="size-8 shrink-0 object-contain" />
              <div className="min-w-0">
                <p className="font-bold leading-snug">{name}</p>
                <code className="block text-xs leading-5 text-[#4a4447] [overflow-wrap:anywhere]">{id}</code>
              </div>
            </div>
            <Redacted bars={redacted[index + 1]} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function UncensoredPlan() {
  const { common, format, pricing, uncensoredPlan: t, plans: { uncensoredPlanFaqs, uncensoredPlans } } = useContent();
  return <>
    <div className="infra-shell px-5 pb-14 pt-28 sm:pb-20 sm:pt-36">
      <div className="mx-auto grid max-w-6xl items-center gap-10 sm:px-5 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div>
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-balance sm:text-5xl">{t.title(format.idr(uncensoredPlans[0].priceIdr))}</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-text-secondary">{t.summary}</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href="#paket" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground hover:bg-cyan-300">
              {t.pick} <ArrowDown size={16} aria-hidden="true" />
            </a>
            <LocalLink to={uncensoredTermsPath} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline">{t.readTerms}</LocalLink>
          </div>
          <p className="mt-5 text-sm leading-6 text-text-secondary">{t.age}</p>
        </div>
        <ModelSheet />
      </div>
    </div>

    <div className="mx-auto max-w-6xl space-y-16 px-5 pb-20 sm:space-y-24">
      <section id="paket" aria-labelledby="packages-title" className="scroll-mt-24">
        <h2 id="packages-title" className="text-3xl font-bold">{t.packagesTitle}</h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-text-secondary">{t.packagesCopy}</p>
        <div className="mt-8 grid border-y border-white/15 md:grid-cols-2 md:divide-x md:divide-white/15">
          {uncensoredPlans.map((plan) => (
            <article key={plan.id} className="border-b border-white/15 py-8 last:border-b-0 md:border-b-0 md:px-9 md:first:pl-0 md:last:pr-0">
              <h3 className="font-semibold text-text-secondary">{plan.name}</h3>
              <p className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">{format.idr(plan.priceIdr)}</p>
              <p className="mb-6 mt-3 text-lg">{pricing.uncensoredQuota(format.tokens(plan.tokens!), format.validity(plan.validityDays))}</p>
              <PlatformLink href={plan.platformUrl}>{t.buy(format.tokens(plan.tokens!))}</PlatformLink>
            </article>
          ))}
        </div>
        <p className="mt-5 text-sm text-text-muted">{t.priceNote}</p>
      </section>

      <div className="grid gap-10 md:grid-cols-[1.3fr_1fr] md:gap-16">
        <section aria-labelledby="what-title">
          <h2 id="what-title" className="text-3xl font-bold">{t.whatTitle}</h2>
          {t.what.map((copy) => <p key={copy} className="mt-4 leading-relaxed text-text-secondary">{copy}</p>)}
        </section>
        <section aria-labelledby="uses-title">
          <h2 id="uses-title" className="text-2xl font-bold">{t.usesTitle}</h2>
          <ul className="mt-4 list-disc space-y-3 pl-5 leading-relaxed text-text-secondary">
            {t.uses.map((use) => <li key={use}>{use}</li>)}
          </ul>
        </section>
      </div>

      <section aria-labelledby="setup-title" className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div>
          <h2 id="setup-title" className="text-3xl font-bold">{t.setupTitle}</h2>
          <ol className="mt-6 list-decimal space-y-4 pl-5 leading-relaxed text-text-secondary marker:font-bold marker:text-primary">
            {t.setup(<code className="break-all text-sm font-semibold text-foreground">{gatewayIntegration.baseUrl}</code>).map((step, index) => <li key={index} className="pl-2">{step}</li>)}
          </ol>
          <a href={gatewayIntegration.quickstartUrl} className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline">{t.apiGuide}</a>
        </div>
        <CodeExample label="curl · Chat Completions" code={chatCurl(uncensoredTerms.models[0].id)} />
      </section>

      <section aria-labelledby="compare-title">
        <h2 id="compare-title" className="text-3xl font-bold">{t.compareTitle}</h2>
        <dl className="mt-7 divide-y divide-white/10 border-y border-white/10">
          {t.compare.map(({ name, copy, path }) => (
            <div key={name} className="grid gap-2 py-5 sm:grid-cols-[14rem_1fr] sm:gap-8">
              <dt className="font-semibold">{path
                ? <LocalLink to={path} suffix={<span className="text-sm font-normal text-text-muted">{common.inIndonesian}</span>} className="text-primary hover:underline">{name}</LocalLink>
                : name}</dt>
              <dd className="leading-relaxed text-text-secondary">{copy}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="rules-title" className="rounded-3xl border border-white/15 bg-white/[0.03] p-6 sm:p-9">
        <h2 id="rules-title" className="text-2xl font-bold">{pricing.uncensoredRulesTitle}</h2>
        <p className="mt-4 leading-relaxed">{pricing.uncensoredRulesIntro}</p>
        <ul className="mt-5 grid list-disc gap-x-12 gap-y-3 pl-5 text-sm leading-relaxed text-text-secondary md:grid-cols-2">
          {pricing.uncensoredRules.map((rule) => <li key={rule}>{rule}</li>)}
        </ul>
        <p className="mt-5 text-sm leading-relaxed">{pricing.uncensoredConsequence}</p>
        <LocalLink to={uncensoredTermsPath} className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline">{t.fullTerms}</LocalLink>
      </section>

      <section aria-labelledby="faq-title" className="mx-auto max-w-3xl">
        <h2 id="faq-title" className="mb-7 text-3xl font-bold text-balance">{t.faqTitle}</h2>
        <FaqList items={uncensoredPlanFaqs} />
      </section>
    </div>
  </>;
}

export default withLocale(UncensoredPlan);
