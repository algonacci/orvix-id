import { Link } from "react-router-dom";
import { DocumentCards } from "@/components/ApiStoreCards";
import { aiPlan, apiStorePricing, aiPlanModelFamilies, codingPlan, formatIdr, formatNumber, formatTokens, formatValidity, imageCredits, pricingCopy, pricingGroups, tokenPlans } from "@/data/pricing";
import { billing, codingPlugins } from "@/data/products";
import { pricingFaqs } from "@/data/siteContent";
import { FaqList } from "@/components/FaqSection";
import ProductLayout, { PlatformLink } from "./products/ProductLayout";

const Harga = () => (
  <ProductLayout title="Harga token AI dan paket Orvix" description="Pilih paket sesuai cara Anda memakai AI: kuota token, pemakaian rutin dengan fair use, coding agent, atau pembuatan gambar." actions={<PlatformLink href={billing.platformUrl}>Isi saldo melalui {billing.paymentMethod}</PlatformLink>}>
    <section aria-labelledby="token-title">
      <p className="text-sm font-semibold text-primary">{pricingCopy.currency}</p>
      <h2 id="token-title" className="mt-3 text-3xl font-bold">{pricingGroups.find((group) => group.id === "token")?.title}</h2>
      <p className="mt-4 max-w-3xl leading-relaxed text-text-secondary">Untuk Anda yang ingin memilih kuota sesuai kebutuhan, dengan pilihan masa berlaku atau tanpa kedaluwarsa. {pricingCopy.tokenRate}</p>
      <p className="mt-3 text-sm leading-relaxed text-text-secondary">Harga berlaku untuk salah satu varian yang Anda pilih. Kuota varian dengan masa berlaku dan tanpa kedaluwarsa berbeda; keduanya bukan kuota gabungan.</p>
      <Link className="mt-4 inline-block font-semibold text-primary hover:underline" to="/token-plan">Bandingkan varian Token Plan →</Link>
      <h3 className="mt-6 text-xl font-semibold">Bagaimana memilih token AI murah untuk uji coba?</h3>
      <p className="mt-2 max-w-3xl leading-relaxed text-text-secondary">
        Mulai dengan {tokenPlans[0].name} seharga {formatIdr(tokenPlans[0].priceIdr)} untuk {formatTokens(tokenPlans[0].tokens)} selama {formatValidity(tokenPlans[0].validityDays)}. Anda bisa menguji integrasi dengan anggaran kecil dan mengisi saldo rupiah lewat QRIS. Jika pengujian berlangsung sesekali, pertimbangkan paket tanpa kedaluwarsa agar sisa kuota tetap bisa dipakai.
      </p>
      <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {tokenPlans.map((plan) => (
          <article key={plan.id} className="flex flex-col rounded-3xl border border-white/10 bg-white/[0.03] p-6">
            <h3 className="text-xl font-bold">{plan.name}</h3>
            <p className="mt-3 text-3xl font-extrabold tracking-tight">{formatIdr(plan.priceIdr)}</p>
            <p className="mt-4 text-sm leading-relaxed text-text-secondary">{plan.audience}</p>
            <ul className="my-6 space-y-3">
              {plan.variants.map((variant) => (
                <li key={variant.id} className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                  <p className="text-xs font-medium text-text-muted">{variant.id === "expiring" ? "Dengan masa berlaku" : "Tanpa kedaluwarsa"}</p>
                  <p className="mt-2 font-semibold">{formatTokens(variant.tokens)}</p>
                  <p className="mt-1 text-sm text-text-secondary">{variant.validityDays === null ? "Tidak kedaluwarsa" : `Berlaku ${formatValidity(variant.validityDays)}`}</p>
                </li>
              ))}
              {!plan.variants.some((variant) => variant.id === "no-expiry") && <li className="px-1 text-xs leading-relaxed text-text-muted">Pilihan tanpa kedaluwarsa tidak tersedia untuk paket ini.</li>}
            </ul>
            <div className="mt-auto"><PlatformLink href={plan.platformUrl}>Pilih {plan.name}</PlatformLink></div>
          </article>
        ))}
      </div>
    </section>

    <section aria-labelledby="ai-title" className="rounded-3xl border border-cyan-300/30 bg-white/[0.03] p-6 sm:p-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <p className="text-sm font-semibold text-primary">{aiPlan.tagline}</p>
          <h2 id="ai-title" className="mt-3 text-3xl font-bold">{aiPlan.name}</h2>
          <p className="mt-4 text-3xl font-extrabold">{formatIdr(aiPlan.priceIdr)} <span className="text-base font-normal text-text-muted">/ {formatValidity(aiPlan.validityDays)}</span></p>
          <p className="mt-4 leading-relaxed text-text-secondary">{aiPlan.audience}</p>
          <div className="mt-6"><Link to="/ai-plan" className="inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-cyan-300">Pilih AI Plan →</Link></div>
        </div>
        <div className="rounded-2xl bg-white/[0.04] p-6">
          <h3 className="text-lg font-bold">Batas pemakaian wajar (fair use)</h3>
          <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-relaxed text-text-secondary">
            <li>{formatNumber(aiPlan.fairUse.requestsPerMinute)} request per menit.</li>
            <li>{formatNumber(aiPlan.fairUse.concurrentRequests)} request bersamaan.</li>
            <li>Hingga {formatTokens(aiPlan.fairUse.dailyTokens)} per hari.</li>
            <li>Token cache dihitung {formatNumber(aiPlan.fairUse.cachedTokenPercent)}%.</li>
          </ul>
          <p className="mt-5 text-sm leading-relaxed text-text-secondary">Lineup mencakup {aiPlanModelFamilies.join(", ")}, dan lainnya. {aiPlan.lineupNote}</p>
        </div>
      </div>
    </section>

    <div className="grid gap-6 md:grid-cols-2">
      <section aria-labelledby="coding-title" className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
        <h2 id="coding-title" className="text-2xl font-bold">{codingPlan.name}</h2>
        <p className="mt-4 text-3xl font-extrabold">{formatIdr(codingPlan.priceIdr)} <span className="text-base font-normal text-text-muted">/ {formatValidity(codingPlan.validityDays)}</span></p>
        <p className="mt-4 font-semibold">{formatTokens(codingPlan.tokens)} untuk coding</p>
        <p className="mt-3 text-sm leading-relaxed text-text-secondary">{codingPlan.audience} Plugin tersedia untuk {codingPlugins.join(", ")}.</p>
        <div className="mt-6"><PlatformLink href={codingPlan.platformUrl}>Pilih Coding Plan</PlatformLink></div>
      </section>
      <section aria-labelledby="image-title" className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
        <h2 id="image-title" className="text-2xl font-bold">{imageCredits.name}</h2>
        <p className="mt-4 text-3xl font-extrabold">{formatIdr(imageCredits.priceIdr)}</p>
        <p className="mt-4 font-semibold">{formatNumber(imageCredits.credits)} kredit · Berlaku {formatValidity(imageCredits.validityDays)}</p>
        <p className="mt-3 text-sm leading-relaxed text-text-secondary">{imageCredits.audience}</p>
        <div className="mt-6"><PlatformLink href={imageCredits.platformUrl}>Beli Image Credits</PlatformLink></div>
      </section>
    </div>

    <p className="border-y border-white/10 py-5 text-sm leading-relaxed text-text-secondary">{pricingCopy.footnote}</p>

    <section aria-labelledby="api-store-title">
      <h2 id="api-store-title" className="text-3xl font-bold">API Store</h2>
      <p className="mb-7 mt-4 leading-relaxed text-text-secondary">
        Harga per {apiStorePricing.lastVerified}. Anda hanya membayar ekstraksi yang berhasil. Semua <Link className="text-primary underline underline-offset-4" to="/api-store">API data Indonesia</Link> tersedia gratis.
      </p>
      <DocumentCards />
    </section>

    <section id="pertanyaan" aria-labelledby="faq-title" className="max-w-4xl">
      <h2 id="faq-title" className="text-3xl font-bold">Pertanyaan tentang paket</h2>
      <div className="mt-8"><FaqList items={pricingFaqs} /></div>
    </section>
  </ProductLayout>
);

export default Harga;
