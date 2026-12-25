import { Mail, MessageCircle } from "lucide-react";
import { docsUrl, platformUrl } from "@/data/pricing";
import { emailPlaceholder, whatsappDisplay } from "@/data/siteContent";
import { useContent } from "@/i18n/content";
import { LocalLink, withLocale } from "@/i18n/locale";
import ProductLayout, { PlatformLink } from "./products/ProductLayout";

const Kontak = () => {
  const { contact: t, whatsapp, site: { contactCopy } } = useContent();
  return (
  <ProductLayout title={t.title} eyebrow={t.eyebrow} description={contactCopy}>
    <section aria-labelledby="contact-title">
      <h2 id="contact-title" className="text-3xl font-bold">{t.discussTitle}</h2>
      <p className="mt-4 max-w-3xl leading-relaxed text-text-secondary">{t.discuss(t.officeLocation, t.location)}</p>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <a href={whatsapp.link()} target="_blank" rel="noopener noreferrer" className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 transition-colors hover:border-cyan-400 sm:p-8"><MessageCircle size={28} className="text-primary" aria-hidden="true" /><h3 className="mt-5 text-xl font-bold">WhatsApp</h3><p className="mt-3 text-xl font-semibold">{whatsappDisplay}</p><p className="mt-3 text-sm leading-relaxed text-text-secondary">{t.whatsappCopy}</p><span className="mt-5 inline-block text-sm font-semibold text-primary">{t.whatsappAction}</span></a>
        <a href={`mailto:${emailPlaceholder}`} className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 transition-colors hover:border-cyan-400 sm:p-8"><Mail size={28} className="text-primary" aria-hidden="true" /><h3 className="mt-5 text-xl font-bold">Email</h3><p className="mt-3 break-all text-xl font-semibold">{emailPlaceholder}</p><p className="mt-3 text-sm leading-relaxed text-text-secondary">{t.emailCopy}</p><span className="mt-5 inline-block text-sm font-semibold text-primary">{t.emailAction}</span></a>
      </div>
    </section>
    <section aria-labelledby="start-title" className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <h2 id="start-title" className="text-2xl font-bold">{t.startTitle}</h2><p className="mt-4 max-w-3xl leading-relaxed text-text-secondary">{t.startCopy}</p><div className="mt-6 flex flex-wrap items-center gap-5"><PlatformLink href={platformUrl}>{t.openPlatform}</PlatformLink><a href={docsUrl} className="text-sm font-semibold text-primary underline underline-offset-4">{t.readDocs}</a><LocalLink to="/layanan" className="text-sm font-semibold text-primary underline underline-offset-4">{t.enterprise}</LocalLink></div>
    </section>
    <section className="max-w-3xl"><h2 className="text-xl font-bold">{t.tellTitle}</h2><p className="mt-4 text-sm leading-relaxed text-text-secondary">{t.tell}</p></section>
  </ProductLayout>
  );
};

export default withLocale(Kontak);
