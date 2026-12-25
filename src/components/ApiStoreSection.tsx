import { ArrowRight } from "lucide-react";
import { useContent } from "@/i18n/content";
import { LocalLink, rich } from "@/i18n/locale";
import { DocumentCards } from "./ApiStoreCards";

const ApiStoreSection = () => {
  const { home, api: { store } } = useContent();
  return (
  <section id="api-store" className="px-4 py-20 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-7xl">
      <span className="section-eyebrow text-text-muted">API Store</span>
      <h2 className="section-title mt-4">{home.apiStoreTitle}</h2>
      <p className="section-copy mb-8 mt-4 max-w-2xl">{rich(store.description)}</p>
      <DocumentCards />
      <LocalLink to="/api-store" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-primary">{home.apiStoreMore} <ArrowRight size={15} /></LocalLink>
    </div>
  </section>
  );
};

export default ApiStoreSection;
