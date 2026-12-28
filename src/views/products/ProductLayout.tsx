import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { useContent } from "@/i18n/content";
import { LocalLink } from "@/i18n/locale";

export function PlatformLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-600">
      {children}<ArrowUpRight size={16} aria-hidden="true" className="shrink-0" />
    </a>
  );
}

export function CodeExample({ label, code }: { label: string; code: string }) {
  return (
    <figure className="min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-background text-foreground">
      <figcaption className="border-b border-white/10 px-5 py-3 text-xs font-semibold tracking-wide text-text-secondary">{label}</figcaption>
      <pre className="whitespace-pre-wrap p-5 text-xs leading-7 [overflow-wrap:anywhere] sm:text-sm sm:leading-5"><code>{code}</code></pre>
    </figure>
  );
}

export function ComparisonTable({ caption, columns, rows }: { caption: string; columns: string[]; rows: ReactNode[][] }) {
  return (
    <div className="mt-8 overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full min-w-[44rem] border-collapse text-left text-sm leading-6">
        <thead>
          <tr className="border-b border-white/20 align-bottom">
            {columns.map((column) => <th key={column} scope="col" className="py-3 pr-6 font-bold text-foreground">{column}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(([head, ...cells], index) => (
            <tr key={index} className="border-b border-white/10 align-top">
              <th scope="row" className="py-4 pr-6 font-semibold text-foreground">{head}</th>
              {cells.map((cell, at) => <td key={at} className="py-4 pr-6 text-text-secondary">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export type BreadcrumbItem = { name: string; path: string };

export default function ProductLayout({ title, description, eyebrow = "Orvix Cloud Platform", actions, children, breadcrumb }: {
  title: string;
  description: ReactNode;
  eyebrow?: string;
  actions?: ReactNode;
  children: ReactNode;
  breadcrumb?: BreadcrumbItem[];
}) {
  const { layout, products: { productNavItems } } = useContent();
  return (
    <div className="pt-24">
      <header className="infra-shell bg-background py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-6">
          {breadcrumb && (
            <nav aria-label="Breadcrumb" className="mb-7 text-sm text-text-muted">
              <ol className="flex flex-wrap items-center gap-2">
                {breadcrumb.map((item, index) => (
                  <li key={item.path} className="flex items-center gap-2">
                    {index === breadcrumb.length - 1
                      ? <span aria-current="page" className="text-text-secondary">{item.name}</span>
                      : <>
                          <LocalLink to={item.path} className="hover:text-foreground">{item.name}</LocalLink>
                          <span aria-hidden="true">/</span>
                        </>}
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-extrabold leading-tight text-foreground sm:text-5xl sm:leading-none">{title}</h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-text-secondary">{description}</p>
          {actions && <div className="mt-8 flex flex-wrap items-center gap-4">{actions}</div>}
          <nav aria-label={layout.productNav} className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/10 pt-6 text-sm text-text-secondary">
            {productNavItems.map((item) => <LocalLink key={item.path} to={item.path} className="hover:text-primary">{item.label}</LocalLink>)}
            <LocalLink to="/harga" className="hover:text-primary">{layout.pricing}</LocalLink>
          </nav>
        </div>
      </header>
      <div className="bg-background text-foreground">
        <div className="mx-auto max-w-6xl space-y-14 px-6 py-16 sm:space-y-20 sm:py-20">{children}</div>
      </div>
    </div>
  );
}
