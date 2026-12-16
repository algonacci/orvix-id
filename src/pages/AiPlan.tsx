import { ArrowDown, ArrowUpRight, Bot, Braces, MessagesSquare, RefreshCw, Terminal } from "lucide-react";
import { Link } from "react-router-dom";
import SEOHead from "@/components/SEOHead";
import AiPlanCheckout from "@/components/AiPlanCheckout";
import { FaqList } from "@/components/FaqSection";
import { aiIntro, aiPlanFaqs, aiSteps, aiUseCases, combinedPlans, fairUseLimits, planComparison } from "@/data/plans";
import { aiPlan, formatValidity, pricingCopy } from "@/data/pricing";
import { gatewayIntegration } from "@/data/products";
import { orvixOne, whatsappUrl } from "@/data/siteContent";

const useCaseIcons = [Bot, Terminal, MessagesSquare, Braces];

export default function AiPlan() {
  return <>
    <SEOHead path="/ai-plan" planFaqs={aiPlanFaqs} />
    <div className="infra-shell px-5 pb-16 pt-24 sm:pb-24 sm:pt-32">
      <div className="mx-auto grid max-w-6xl items-start sm:px-5 gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-16">
        <div>
          <h1 className="text-4xl font-bold leading-[1.1] tracking-tight sm:text-6xl">
            AI Plan dengan <span className="block text-primary">kuota harian</span>
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-text-secondary sm:mt-6 sm:text-lg">{aiIntro.summary}</p>
          <div className="mt-3 flex max-w-lg gap-3 text-sm leading-relaxed sm:mt-6 sm:text-base">
            <RefreshCw size={18} aria-hidden="true" className="mt-1 shrink-0 text-primary" />
            <p className="text-balance">{aiIntro.daily}</p>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-4 sm:mt-8 sm:gap-6">
            <p className="text-lg font-bold sm:text-2xl">{pricingCopy.aiPlanPrice}</p>
            <a href="#checkout" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-cyan-300">
              Bayar QRIS <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
        <AiPlanCheckout />
      </div>
    </div>

    <div className="mx-auto max-w-6xl space-y-16 px-5 pb-20 sm:space-y-24">
      <section aria-labelledby="use-cases">
        <h2 id="use-cases" className="text-3xl font-bold">Untuk apa Anda memakai AI setiap hari?</h2>
        <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {aiUseCases.map(({ title, copy }, index) => {
            const Icon = useCaseIcons[index];
            return <div key={title} className="border-t border-white/15 pt-5">
              <Icon size={22} aria-hidden="true" className="text-primary" />
              <h3 className="mt-3 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-text-secondary">{copy}</p>
            </div>;
          })}
        </div>
      </section>

      <section aria-labelledby="fair-use-title" className="rounded-3xl border border-primary/20 bg-primary/[.04] p-6 sm:p-9">
        <h2 id="fair-use-title" className="text-2xl font-bold">Batas pemakaian wajar (fair use)</h2>
        <ul className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {fairUseLimits.map(({ value, label }) => (
            <li key={label}><strong className="block text-xl text-primary">{value}</strong>{" "}<span className="text-sm text-text-secondary">{label}</span></li>
          ))}
        </ul>
        <p className="mt-7 border-t border-white/10 pt-5 text-sm leading-6 text-text-secondary">
          Kuota harian reset pukul {aiPlan.resetTime} selama masa aktif {formatValidity(aiPlan.validityDays)}.
        </p>
      </section>

      <section aria-labelledby="setup-title" className="grid gap-8 lg:grid-cols-[2fr_3fr]">
        <div>
          <h2 id="setup-title" className="text-3xl font-bold">Cara memakai AI Plan</h2>
          <div className="mt-5 flex flex-wrap gap-5 text-sm font-semibold text-primary">
            <a href={orvixOne.url} className="hover:underline">Buka Orvix One <ArrowUpRight size={16} aria-hidden="true" className="inline" /></a>
            <a href={gatewayIntegration.quickstartUrl} className="hover:underline">Panduan API <ArrowUpRight size={16} aria-hidden="true" className="inline" /></a>
          </div>
        </div>
        <ol className="space-y-6">
          {aiSteps.map(({ title, copy }, index) => (
            <li key={title} className="flex gap-4">
              <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full border border-primary/30 text-sm font-bold text-primary">{index + 1}</span>
              <div><h3 className="text-lg font-semibold">{title}</h3><p className="mt-1 text-sm leading-6 text-text-secondary">{copy}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="compare-title">
        <h2 id="compare-title" className="text-3xl font-bold">Bandingkan paket AI</h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-text-secondary">{combinedPlans}</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {planComparison.map(({ name, price, usage, audience, path, action }) => (
            <article key={name} className="flex flex-col rounded-2xl border border-white/10 bg-white/[.03] p-6">
              <h3 className="font-semibold">{name}</h3>
              <p className="mt-2 text-xl font-bold">{price}</p>
              <p className="mt-4 text-sm leading-6 text-text-secondary">{audience}</p>
              <p className="mb-6 mt-2 text-sm leading-6 text-text-secondary">{usage}</p>
              {path.startsWith("#")
                ? <a className="mt-auto text-sm font-bold text-primary hover:underline" href={path}>{action} ↑</a>
                : <Link reloadDocument className="mt-auto text-sm font-bold text-primary hover:underline" to={path}>{action} →</Link>}
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="faq-title" className="mx-auto max-w-3xl">
        <h2 id="faq-title" className="mb-7 text-balance text-3xl font-bold">Pertanyaan tentang AI Plan</h2>
        <FaqList items={aiPlanFaqs} />
        <a href={whatsappUrl} className="mt-6 inline-block text-sm text-primary hover:underline">Hubungi Orvix melalui WhatsApp →</a>
      </section>
    </div>
  </>;
}
