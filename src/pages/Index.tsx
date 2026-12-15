import BlogGuides from "@/components/BlogGuides";
import SEOHead from "@/components/SEOHead";
import HeroSection from "@/components/HeroSection";
import PlatformSection from "@/components/PlatformSection";
import CodingSection from "@/components/CodingSection";
import ApiStoreSection from "@/components/ApiStoreSection";
import DomainSection from "@/components/DomainSection";
import EnterpriseSection from "@/components/EnterpriseSection";
import OrvixOneSection from "@/components/OrvixOneSection";
import RoadmapSection from "@/components/RoadmapSection";
import FaqSection from "@/components/FaqSection";
import FinalCtaSection from "@/components/FinalCtaSection";

const Index = () => (
  <>
    <SEOHead path="/" />
    <HeroSection />
    <PlatformSection />
    <CodingSection />
    <ApiStoreSection />
    <DomainSection />
    <EnterpriseSection />
    <OrvixOneSection />
    <RoadmapSection />
    <BlogGuides />
    <FaqSection />
    <FinalCtaSection />
  </>
);

export default Index;
