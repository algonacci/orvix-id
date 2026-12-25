import { createContext, Fragment, useContext, type ComponentType, type ReactNode } from "react";
import { englishPaths, indonesianPaths, isEnglishPath } from "../../scripts/seo-base.mjs";

export type Locale = "id" | "en";

export const localeOf = (path: string): Locale => (isEnglishPath(path) ? "en" : "id");

/** Address of the same page in the other language, or null when it exists in one language only. */
export function alternatePath(path: string): string | null {
  const clean = path.replace(/\/+$/, "") || "/";
  return (isEnglishPath(clean) ? indonesianPaths[clean] : englishPaths[clean]) ?? null;
}

/** Where an Indonesian address points in this locale; English pages keep Indonesian-only targets. */
export function pathFor(path: string, locale: Locale) {
  const [base, hash] = path.split("#");
  const target = locale === "en" ? englishPaths[base] : undefined;
  return { href: (target ?? base) + (hash !== undefined ? `#${hash}` : ""), indonesianOnly: locale === "en" && !target && base.startsWith("/") };
}

const LocaleContext = createContext<Locale>("id");
export const useLocale = () => useContext(LocaleContext);

export function withLocale<P extends object>(Component: ComponentType<P>) {
  return function Localized({ locale = "id", ...props }: P & { locale?: Locale }) {
    return <LocaleContext.Provider value={locale}><Component {...(props as P)} /></LocaleContext.Provider>;
  };
}

/** Internal link written with the Indonesian address; on English pages an Indonesian-only target gets hreflang="id". */
export function LocalLink({ to, children, suffix, ...props }: { to: string; children: ReactNode; suffix?: ReactNode } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const { href, indonesianOnly } = pathFor(to, useLocale());
  return <a href={href} hrefLang={indonesianOnly ? "id" : undefined} {...props}>{children}{indonesianOnly && suffix}</a>;
}

/** Renders [[name]] as an Indonesian name with lang="id". Indonesian copy never contains the marker. */
export function rich(text: string): ReactNode {
  if (!text.includes("[[")) return text;
  return text.split(/\[\[([^\]]+)\]\]/).map((part, index) => (index % 2 ? <span key={index} lang="id">{part}</span> : <Fragment key={index}>{part}</Fragment>));
}
