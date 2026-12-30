import { apiStorePrivacyPath, siteName, uncensoredTermsPath } from "@/data/siteContent";
import { useContent } from "@/i18n/content";
import { LocalLink, useLocale, withLocale } from "@/i18n/locale";

export const SocialLinks = ({ centered = false }: { centered?: boolean }) => (
  <div className={`mt-2 flex flex-wrap gap-x-5 text-sm text-text-secondary ${centered ? "justify-center" : ""}`}>
    <a href="https://www.instagram.com/orvix_id" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center transition hover:text-foreground">Instagram</a>
    <a href="https://www.linkedin.com/company/orvix-cloud-platform" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center transition hover:text-foreground">LinkedIn</a>
  </div>
);

const Footer = () => {
  const { footer, nav } = useContent();
  const locale = useLocale();
  return (
    <footer className="border-t border-white/10 px-4 pb-10 pt-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl px-2 py-8 sm:px-0">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1fr_0.7fr_0.7fr_0.8fr]">
          <div className="max-w-md">
            <LocalLink to="/" className="inline-flex items-center gap-2.5 font-display text-xl font-semibold text-foreground"><img src="/logo.svg" alt="" width={28} height={28} className="h-7 w-7" aria-hidden="true" />{siteName}</LocalLink>
            <p className="mt-3 text-sm leading-7 text-text-secondary">{footer.blurb}</p>
            <SocialLinks />
          </div>
          <div>
            <p className="section-eyebrow text-text-muted">{nav.productsLabel}</p>
            <div className="mt-4 space-y-2 text-sm">
              {nav.products.map((item) => <LocalLink key={item.path} to={item.path} className="block text-text-secondary transition hover:text-foreground">{item.label}</LocalLink>)}
            </div>
          </div>
          <div>
            <p className="section-eyebrow text-text-muted">{footer.navigation}</p>
            <div className="mt-4 space-y-2 text-sm">
              {footer.items.map((item) => <LocalLink key={item.path} to={item.path} className="block text-text-secondary transition hover:text-foreground">{item.label}</LocalLink>)}
              <LocalLink to="/wilayah" className="block text-text-secondary transition hover:text-foreground">{footer.wilayah}</LocalLink>
              <LocalLink to="/libur-nasional" className="block text-text-secondary transition hover:text-foreground">{footer.holidays}</LocalLink>
              <LocalLink to="/cek-nik" className="block text-text-secondary transition hover:text-foreground">{footer.cekNik}</LocalLink>
              <LocalLink to="/kode-bank" className="block text-text-secondary transition hover:text-foreground">{footer.banks}</LocalLink>
              <LocalLink to="/kbli" className="block text-text-secondary transition hover:text-foreground">{footer.kbli}</LocalLink>
            </div>
          </div>
          <div>
            <p className="section-eyebrow text-text-muted">{footer.platform}</p>
            <a href={nav.login.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-semibold text-primary hover:text-cyan-300">{nav.login.label}</a>
            <p className="mt-3 text-sm leading-6 text-text-secondary">{footer.billing}</p>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between"><span>{footer.copyright}</span><span className="flex flex-wrap gap-x-5 gap-y-2"><LocalLink to={apiStorePrivacyPath} className="hover:text-foreground">{footer.privacy}</LocalLink><LocalLink to={uncensoredTermsPath} className="hover:text-foreground">{footer.uncensoredTerms}</LocalLink><span>Orvix Cloud Platform</span><a href={locale === "en" ? "https://algonetwork.id/en" : "https://algonetwork.id/"} className="hover:text-foreground">{footer.network}</a></span></div>
      </div>
    </footer>
  );
};

export default withLocale(Footer);
