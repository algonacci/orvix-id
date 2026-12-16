import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { FaqList } from "@/components/FaqSection";
import SEOHead from "@/components/SEOHead";
import { combinedPlans, planChoice, tokenIntro, tokenPlanFaqs } from "@/data/plans";
import { formatIdr, formatTokens, formatValidity, pricingCopy, tokenPlans, type PlanVariant } from "@/data/pricing";
import { gatewayIntegration } from "@/data/products";
import { PlatformLink } from "./products/ProductLayout";

const variants = [
  { id: "expiring", label: "Berjangka" },
  { id: "no-expiry", label: "Tanpa kedaluwarsa" },
] as const;

function PackagePicker() {
  const expiringRadio = useRef<HTMLInputElement>(null);
  const [selection, setSelection] = useState<PlanVariant["id"]>("expiring");

  return (
    <section aria-labelledby="packages-title">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h2 id="packages-title" className="text-2xl font-bold">Pilih masa berlaku</h2>
        <fieldset className="inline-flex max-w-full rounded-xl border border-white/15 bg-background p-1">
          <legend className="sr-only">Masa berlaku paket</legend>
          {variants.map(({ id, label }) => (
            <label key={id} className="cursor-pointer">
              <input type="radio" ref={id === "expiring" ? expiringRadio : undefined} name="validity" value={id} checked={selection === id} onChange={() => setSelection(id)} className="peer sr-only" />
              <span className="flex min-h-11 items-center rounded-lg px-3 text-center text-sm font-semibold text-text-secondary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white sm:px-5">
                {label}
              </span>
            </label>
          ))}
        </fieldset>
      </div>
      <p className="mt-4 max-w-3xl text-sm leading-6 text-text-secondary">{tokenIntro.variants}</p>
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
        {tokenPlans.map((plan) => {
          const available = plan.variants.some(({ id }) => id === selection);
          return (
            <article key={plan.id} className="flex flex-col rounded-2xl border border-white/15 bg-white/[.035] p-5 lg:p-6">
              <h3 className="text-lg font-semibold text-primary">{plan.name}</h3>
              <p className="mt-2 text-3xl font-bold tracking-tight">{formatIdr(plan.priceIdr)}</p>
              <div className="my-5 border-y border-white/10 py-5">
                {plan.variants.map((variant) => (
                  <div key={variant.id} hidden={variant.id !== selection}>
                    <p className="font-semibold">{formatTokens(variant.tokens)}</p>
                    <p className="mt-1 text-sm text-text-secondary">{formatValidity(variant.validityDays)}</p>
                  </div>
                ))}
                {!available && <p className="text-sm leading-6 text-text-secondary">Hanya tersedia untuk {formatValidity(plan.validityDays)} dengan {formatTokens(plan.tokens)}.</p>}
              </div>
              <p className="mb-5 text-sm leading-6 text-text-secondary">{plan.audience}</p>
              {available
                ? <a href={plan.platformUrl} className="mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-primary/40 text-sm font-semibold text-primary hover:bg-primary/10">
                    Pilih {plan.name} <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                : <button type="button" onClick={() => {
                    setSelection("expiring");
                    expiringRadio.current?.focus();
                  }} className="mt-auto min-h-11 rounded-xl border border-white/20 text-sm font-semibold hover:bg-white/5">
                    Lihat varian berjangka
                  </button>}
            </article>
          );
        })}
      </div>
      <p className="mt-5 text-sm text-text-muted">{pricingCopy.footnote}</p>
    </section>
  );
}

export default function TokenPlan() {
  return <>
    <SEOHead path="/token-plan" planFaqs={tokenPlanFaqs} />
    <div className="infra-shell px-5 pb-14 pt-28 sm:pb-20 sm:pt-36">
      <div className="mx-auto max-w-6xl sm:px-5">
        <p className="section-eyebrow text-primary">Token Plan</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">{tokenIntro.title}</h1>
        <p className="mt-5 max-w-xl text-balance text-lg leading-relaxed text-text-secondary">{tokenIntro.summary}</p>
      </div>
    </div>
    <div className="mx-auto max-w-6xl space-y-16 px-5 pb-20 sm:space-y-20">
      <PackagePicker />
      <div className="grid gap-10 border-y border-white/10 py-12 md:grid-cols-2 md:gap-16">
        <section>
          <h2 className="text-2xl font-bold">Cara kerja token</h2>
          <p className="mt-4 leading-relaxed text-text-secondary">{tokenIntro.billing}</p>
          <p className="mt-3 leading-relaxed text-text-secondary">{tokenIntro.validity}</p>
        </section>
        <section>
          <h2 className="text-2xl font-bold">Token Plan atau AI Plan?</h2>
          <p className="mt-4 leading-relaxed text-text-secondary">{planChoice}</p>
          <p className="mt-3 leading-relaxed text-text-secondary">{combinedPlans}</p>
          <Link to="/ai-plan" className="mt-5 inline-block font-semibold text-primary hover:underline">Lihat AI Plan →</Link>
        </section>
      </div>
      <section className="rounded-3xl border border-primary/20 bg-primary/[0.045] p-6 sm:p-9">
        <h2 className="text-2xl font-bold">Cara membeli Token Plan</h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-text-secondary">{tokenIntro.purchase}</p>
        <div className="mt-6 flex flex-wrap items-center gap-5">
          <PlatformLink href={tokenPlans[0].platformUrl}>Beli di platform</PlatformLink>
          <a href={gatewayIntegration.quickstartUrl} className="text-sm font-semibold text-primary hover:underline">Panduan integrasi API →</a>
        </div>
      </section>
      <section className="mx-auto max-w-3xl">
        <h2 className="mb-7 text-3xl font-bold">Pertanyaan tentang Token Plan</h2>
        <FaqList items={tokenPlanFaqs} />
      </section>
    </div>
  </>;
}
