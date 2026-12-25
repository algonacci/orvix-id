import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import Logo from "@/components/Logo";
import { useContent } from "@/i18n/content";
import { alternatePath, LocalLink, pathFor, useLocale, withLocale } from "@/i18n/locale";

// Pages that exist in one language only send the switch to the other language's home page.
export function LanguageSwitch({ path }: { path: string }) {
  const { nav } = useContent();
  const locale = useLocale();
  const href = alternatePath(path) ?? (locale === "en" ? "/" : "/en");
  return (
    <a href={href} hrefLang={nav.switchLang} lang={nav.switchLang} aria-label={nav.switchLabel} title={nav.switchLabel} className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-white/10 px-2.5 text-[13px] font-semibold text-text-secondary transition hover:border-white/25 hover:text-foreground">
      {nav.switchShort}
    </a>
  );
}

// Menus stay in <template> until opened, so closed menus add nothing to the page (src/scripts/site.ts).
const Navbar = ({ path }: { path: string }) => {
  const { nav } = useContent();
  const locale = useLocale();
  const current = (to: string) => pathFor(to, locale).href === path;

  return (
    <nav aria-label={nav.label} className="fixed left-0 right-0 top-0 z-50 border-b border-white/[0.08] bg-background/75 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl py-3.5">
        <div className="flex items-center justify-between gap-4">
          <Logo />
          <div className="hidden items-center gap-6 md:flex lg:gap-7">
            <button
              type="button"
              id="product-menu-trigger"
              aria-haspopup="menu"
              aria-expanded="false"
              className="group flex items-center gap-1 text-[13px] font-medium text-text-secondary outline-hidden hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary"
            >
              {nav.productsLabel}<ChevronDown size={13} className="transition group-data-[state=open]:rotate-180" />
            </button>
            <template id="product-menu-template">
              <div id="product-menu" role="menu" aria-orientation="vertical" aria-labelledby="product-menu-trigger" data-state="open" data-side="bottom" data-align="center" tabIndex={-1} className="z-[60] w-52 rounded-xl border border-white/10 bg-[#0a1224] p-2 shadow-2xl">
                {nav.products.map((item) => (
                  <LocalLink key={item.path} to={item.path} role="menuitem" tabIndex={-1} className="block rounded-lg px-3 py-2.5 text-sm text-text-secondary outline-hidden data-[highlighted]:bg-white/[0.06] data-[highlighted]:text-foreground">{item.label}</LocalLink>
                ))}
              </div>
            </template>
            {nav.items.map((item) => (
              <LocalLink key={item.path} to={item.path} aria-current={current(item.path) ? "page" : undefined} className={`text-[13px] font-medium transition ${current(item.path) ? "text-foreground" : "text-text-secondary hover:text-foreground"}`}>{item.label}</LocalLink>
            ))}
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <LanguageSwitch path={path} />
            <a href={nav.login.url} target="_blank" rel="noopener noreferrer" className="hidden min-h-10 items-center gap-2 rounded-lg bg-[linear-gradient(135deg,#eafbff,#a8ebff)] px-4 text-[13px] font-semibold text-[#07111c] shadow-[0_8px_28px_rgba(64,220,255,0.18)] transition hover:-translate-y-0.5 md:inline-flex">
              {nav.login.label}<ArrowRight size={15} />
            </a>
            <button id="mobile-navigation-toggle" aria-expanded="false" aria-controls="mobile-navigation" aria-label={nav.openMenu} data-label-open={nav.openMenu} data-label-close={nav.closeMenu} className="rounded-lg border border-white/10 bg-white/[0.03] p-2 text-foreground md:hidden">
              <Menu size={20} />
            </button>
          </div>
          <template id="mobile-navigation-icons"><Menu size={20} /><X size={20} /></template>
        </div>
        <template id="mobile-navigation-template">
          <div id="mobile-navigation" className="mt-3 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-xl border border-white/10 bg-[#0a1224] p-3 shadow-2xl md:hidden">
            <p className="px-4 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-text-muted">{nav.productsLabel}</p>
            <div className="grid grid-cols-2 gap-1 border-b border-white/10 pb-2">
              {nav.products.map((item) => <LocalLink key={item.path} to={item.path} className="rounded-xl px-4 py-3 text-sm font-medium text-text-secondary hover:bg-white/[0.04] hover:text-foreground">{item.label}</LocalLink>)}
            </div>
            <div className="mt-2 flex flex-col gap-1">
              {nav.items.map((item) => <LocalLink key={item.path} to={item.path} className="rounded-xl px-4 py-3 text-sm font-medium text-text-secondary hover:bg-white/[0.04] hover:text-foreground">{item.label}</LocalLink>)}
              <a href={nav.login.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,#eafbff,#a8ebff)] px-4 py-3 text-sm font-semibold text-[#07111c]">{nav.login.label}<ArrowRight size={16} /></a>
            </div>
          </div>
        </template>
      </div>
    </nav>
  );
};

export default withLocale(Navbar);
