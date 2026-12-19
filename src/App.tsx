import { lazy, Suspense } from "react";
import { BrowserRouter, Link, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import ScrollToTop from "@/components/ScrollToTop";
import AttributionCookie from "@/components/AttributionCookie";
import Index from "./pages/Index";

const Tentang = lazy(() => import("./pages/Tentang"));
const Layanan = lazy(() => import("./pages/Layanan"));
const Kontak = lazy(() => import("./pages/Kontak"));
const ServiceDetail = lazy(() => import("./pages/ServiceDetail"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Harga = lazy(() => import("./pages/Harga"));
const AiGateway = lazy(() => import("./pages/products/AiGateway"));
const Coding = lazy(() => import("./pages/products/Coding"));
const ApiStore = lazy(() => import("./pages/products/ApiStore"));
const ApiStoreProduct = lazy(() => import("./pages/products/ApiStoreProduct"));
const Domain = lazy(() => import("./pages/products/Domain"));
const AiPlan = lazy(() => import("./pages/AiPlan"));
const TokenPlan = lazy(() => import("./pages/TokenPlan"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const WilayahIndex = lazy(() => import("./pages/wilayah/WilayahIndex"));
const WilayahProvince = lazy(() => import("./pages/wilayah/WilayahProvince"));
const WilayahRegency = lazy(() => import("./pages/wilayah/WilayahRegency"));

function SiteNavigation() {
  const { pathname } = useLocation();
  return pathname.replace(/\/$/, "") === "/ai-plan" ? <header className="absolute inset-x-0 top-0 z-10 border-b border-white/10"><nav aria-label="Navigasi AI Plan" className="container mx-auto flex h-16 items-center justify-between px-5 sm:h-20"><Link to="/" className="text-2xl font-bold tracking-tight">orvix<span className="text-primary">.</span></Link><a href="#checkout" className="text-sm font-semibold text-primary">Aktifkan AI Plan →</a></nav></header> : <Navbar />;
}
function SiteFooter() {
  const { pathname } = useLocation();
  return pathname.replace(/\/$/, "") === "/ai-plan" ? <footer className="border-t border-white/10 p-8 text-center text-sm text-text-secondary">Orvix Cloud Platform · <Link to="/" className="text-primary">Kembali ke beranda</Link></footer> : <Footer />;
}

const App = () => (
  <BrowserRouter>
    <AttributionCookie />
    <ScrollToTop />
    <SiteNavigation />
    <main className="min-h-screen">
      <Suspense fallback={<div role="status" aria-busy="true" className="min-h-screen" />}>
        <Routes>
          <Route path="/" element={<Index />} />
          {/* C3 routes */}
          <Route path="/harga" element={<Harga />} />
          <Route path="/ai-gateway" element={<AiGateway />} />
          <Route path="/ai-plan" element={<AiPlan />} />
          <Route path="/token-plan" element={<TokenPlan />} />
          <Route path="/coding" element={<Coding />} />
          <Route path="/api-store" element={<ApiStore />} />
          <Route path="/api-store/:slug" element={<ApiStoreProduct />} />
          <Route path="/domain" element={<Domain />} />
          <Route path="/tentang" element={<Tentang />} />
          <Route path="/kontak" element={<Kontak />} />
          <Route path="/layanan" element={<Layanan />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/wilayah" element={<WilayahIndex />} />
          <Route path="/wilayah/:province" element={<WilayahProvince />} />
          <Route path="/wilayah/:province/:regency" element={<WilayahRegency />} />
          {/* End C3 routes */}
          <Route path="/about" element={<Tentang />} />
          <Route path="/services" element={<Layanan />} />
          <Route path="/services/:slug" element={<ServiceDetail />} />
          <Route path="/contact" element={<Kontak />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </main>
    <SiteFooter />
    <WhatsAppButton />
  </BrowserRouter>
);

export default App;
