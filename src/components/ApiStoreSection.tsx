import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { apiStore } from "@/data/products";
import { DocumentCards } from "./ApiStoreCards";

const ApiStoreSection = () => (
  <section id="api-store" className="px-4 py-20 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-7xl">
      <span className="section-eyebrow text-text-muted">API Store</span>
      <h2 className="section-title mt-4">Ekstraksi dokumen dan data Indonesia</h2>
      <p className="section-copy mb-8 mt-4 max-w-2xl">{apiStore.description}</p>
      <DocumentCards />
      <Link to="/api-store" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-primary">Jelajahi API Store <ArrowRight size={15} /></Link>
    </div>
  </section>
);

export default ApiStoreSection;
