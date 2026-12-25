import { platformUrl } from "@/data/pricing";
import { useContent } from "@/i18n/content";
import { LocalLink, rich, withLocale } from "@/i18n/locale";
import ProductLayout, { PlatformLink } from "./products/ProductLayout";

const Tentang = () => {
  const { about: t, common, products: { billing, community, liveProducts, roadmapIntro, roadmapProducts }, site: { enterpriseScopeNote } } = useContent();
  return (
  <ProductLayout title={t.title} eyebrow={t.eyebrow} description={t.description} actions={<PlatformLink href={platformUrl}>{t.openPlatform}</PlatformLink>}>
    <section aria-labelledby="focus-title" className="max-w-4xl">
      <h2 id="focus-title" className="text-3xl font-bold">{t.focusTitle}</h2>
      <p className="mt-5 leading-relaxed text-text-secondary">{t.focus}</p>
      <p className="mt-4 leading-relaxed text-text-secondary">{billing.description}</p>
    </section>
    <section aria-labelledby="live-title">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{t.liveEyebrow}</p>
      <h2 id="live-title" className="mt-3 text-3xl font-bold">{t.liveTitle}</h2>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {liveProducts.map((product) => <LocalLink key={product.id} to={product.path ?? "/harga"} suffix={<span className="mt-2 block text-xs text-text-muted">{common.inIndonesian.trim()}</span>} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors hover:border-cyan-400"><h3 className="text-xl font-bold">{product.name}</h3><p className="mt-3 text-sm leading-relaxed text-text-secondary">{rich(product.description)}</p><span className="mt-4 inline-block text-sm font-semibold text-primary">{t.learn}</span></LocalLink>)}
      </div>
    </section>
    <section className="grid gap-8 md:grid-cols-2">
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"><h2 className="text-2xl font-bold">{t.enterpriseTitle}</h2><p className="mt-4 text-sm leading-relaxed text-text-secondary">{enterpriseScopeNote}</p><LocalLink to="/layanan" className="mt-5 inline-block text-sm font-semibold text-primary underline underline-offset-4">{t.enterpriseMore}</LocalLink></div>
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"><h2 className="text-2xl font-bold">{t.communityTitle}</h2><p className="mt-4 font-semibold">{community.name}</p><p className="mt-3 text-sm leading-relaxed text-text-secondary">{community.description}</p></div>
    </section>
    <section aria-labelledby="roadmap-title" className="border-t border-white/10 pt-8">
      <h2 id="roadmap-title" className="text-2xl font-bold">{t.roadmapTitle}</h2><p className="mt-4 text-sm leading-relaxed text-text-secondary">{roadmapIntro}</p><ul className="mt-5 flex flex-wrap gap-2">{roadmapProducts.map((product) => <li key={product.id} className="rounded-lg border border-white/10 px-3 py-2 text-sm text-text-muted">{product.name}</li>)}</ul>
    </section>
  </ProductLayout>
  );
};

export default withLocale(Tentang);
