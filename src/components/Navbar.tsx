import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { navigation } from "@/data/siteContent";

// Menus stay in <template> until opened, so closed menus add nothing to the page (src/scripts/site.ts).
const Navbar = ({ path }: { path: string }) => {
  const items = navigation.items.filter((item) => item.path !== "/");

  return (
    <nav aria-label="Navigasi utama" className="fixed left-0 right-0 top-0 z-50 border-b border-white/[0.08] bg-background/75 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl py-3.5">
        <div className="flex items-center justify-between gap-4">
          <a href="/" data-close-mobile-nav className="inline-flex items-center gap-2.5 font-display text-lg font-semibold tracking-[-0.02em] text-foreground">
            <img src="/logo.svg" alt="" className="h-7 w-7" aria-hidden="true" />Orvix<span className="-ml-2.5 text-primary">.id</span>
          </a>
          <div className="hidden items-center gap-6 md:flex lg:gap-7">
            <button
              type="button"
              id="product-menu-trigger"
              aria-haspopup="menu"
              aria-expanded="false"
              className="group flex items-center gap-1 text-[13px] font-medium text-text-secondary outline-hidden hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary"
            >
              {navigation.productsLabel}<ChevronDown size={13} className="transition group-data-[state=open]:rotate-180" />
            </button>
            <template id="product-menu-template">
              <div id="product-menu" role="menu" aria-orientation="vertical" aria-labelledby="product-menu-trigger" data-state="open" data-side="bottom" data-align="center" tabIndex={-1} className="z-[60] w-52 rounded-xl border border-white/10 bg-[#0a1224] p-2 shadow-2xl">
                {navigation.products.map((item) => (
                  <a key={item.path} href={item.path} role="menuitem" tabIndex={-1} className="block rounded-lg px-3 py-2.5 text-sm text-text-secondary outline-hidden data-[highlighted]:bg-white/[0.06] data-[highlighted]:text-foreground">{item.label}</a>
                ))}
              </div>
            </template>
            {items.map((item) => (
              <a key={item.path} href={item.path} aria-current={path === item.path ? "page" : undefined} className={`text-[13px] font-medium transition ${path === item.path ? "text-foreground" : "text-text-secondary hover:text-foreground"}`}>{item.label}</a>
            ))}
          </div>
          <a href={navigation.login.url} target="_blank" rel="noopener noreferrer" className="hidden min-h-10 items-center gap-2 rounded-lg bg-[linear-gradient(135deg,#eafbff,#a8ebff)] px-4 text-[13px] font-semibold text-[#07111c] shadow-[0_8px_28px_rgba(64,220,255,0.18)] transition hover:-translate-y-0.5 md:inline-flex">
            {navigation.login.label}<ArrowRight size={15} />
          </a>
          <button id="mobile-navigation-toggle" aria-expanded="false" aria-controls="mobile-navigation" aria-label="Buka menu" className="rounded-lg border border-white/10 bg-white/[0.03] p-2 text-foreground md:hidden">
            <Menu size={20} />
          </button>
          <template id="mobile-navigation-icons"><Menu size={20} /><X size={20} /></template>
        </div>
        <template id="mobile-navigation-template">
          <div id="mobile-navigation" className="mt-3 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-xl border border-white/10 bg-[#0a1224] p-3 shadow-2xl md:hidden">
            <p className="px-4 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-text-muted">{navigation.productsLabel}</p>
            <div className="grid grid-cols-2 gap-1 border-b border-white/10 pb-2">
              {navigation.products.map((item) => <a key={item.path} href={item.path} className="rounded-xl px-4 py-3 text-sm font-medium text-text-secondary hover:bg-white/[0.04] hover:text-foreground">{item.label}</a>)}
            </div>
            <div className="mt-2 flex flex-col gap-1">
              {items.map((item) => <a key={item.path} href={item.path} className="rounded-xl px-4 py-3 text-sm font-medium text-text-secondary hover:bg-white/[0.04] hover:text-foreground">{item.label}</a>)}
              <a href={navigation.login.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,#eafbff,#a8ebff)] px-4 py-3 text-sm font-semibold text-[#07111c]">{navigation.login.label}<ArrowRight size={16} /></a>
            </div>
          </div>
        </template>
      </div>
    </nav>
  );
};

export default Navbar;
