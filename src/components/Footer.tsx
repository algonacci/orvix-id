import { apiStorePrivacyPath, footerCopy, navigation, siteName } from "@/data/siteContent";

const Footer = () => (
  <footer className="border-t border-white/10 px-4 pb-10 pt-14 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-7xl px-2 py-8 sm:px-0">
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1fr_0.7fr_0.7fr_0.8fr]">
        <div className="max-w-md">
          <a href="/" className="inline-flex items-center gap-2.5 font-display text-xl font-semibold text-foreground"><img src="/logo.svg" alt="" width={28} height={28} className="h-7 w-7" aria-hidden="true" />{siteName}</a>
          <p className="mt-3 text-sm leading-7 text-text-secondary">Cloud platform untuk developer Indonesia: AI Gateway, paket AI dan coding, API data Indonesia, dan domain. Layanan enterprise untuk kebutuhan yang perlu ditangani langsung.</p>
        </div>
        <div>
          <p className="section-eyebrow text-text-muted">{navigation.productsLabel}</p>
          <div className="mt-4 space-y-2 text-sm">
            {navigation.products.map((item) => <a key={item.path} href={item.path} className="block text-text-secondary transition hover:text-foreground">{item.label}</a>)}
          </div>
        </div>
        <div>
          <p className="section-eyebrow text-text-muted">Navigasi</p>
          <div className="mt-4 space-y-2 text-sm">
            {navigation.items.filter((item) => item.path !== "/").map((item) => <a key={item.path} href={item.path} className="block text-text-secondary transition hover:text-foreground">{item.label}</a>)}
            <a href="/wilayah" className="block text-text-secondary transition hover:text-foreground">Wilayah Indonesia</a>
          </div>
        </div>
        <div>
          <p className="section-eyebrow text-text-muted">Platform</p>
          <a href={navigation.login.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-semibold text-primary hover:text-cyan-300">{navigation.login.label}</a>
          <p className="mt-3 text-sm leading-6 text-text-secondary">{footerCopy.billing}</p>
        </div>
      </div>
      <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between"><span>{footerCopy.copyright}</span><span className="flex flex-wrap gap-x-5 gap-y-2"><a href={apiStorePrivacyPath} className="hover:text-foreground">Privasi API Store</a><span>Orvix Cloud Platform</span></span></div>
    </div>
  </footer>
);

export default Footer;
