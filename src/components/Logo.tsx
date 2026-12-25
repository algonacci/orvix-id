import { LocalLink } from "@/i18n/locale";

const Logo = () => (
  <LocalLink to="/" data-close-mobile-nav className="inline-flex items-center gap-2.5 font-display text-lg font-semibold tracking-[-0.02em] text-foreground">
    <img src="/logo.svg" alt="" width={28} height={28} className="h-7 w-7" aria-hidden="true" />Orvix<span className="-ml-2.5 text-primary">.id</span>
  </LocalLink>
);

export default Logo;
