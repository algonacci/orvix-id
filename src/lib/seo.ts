import { emailPlaceholder, faqs, pricingFaqs, siteLocale, siteName, siteUrl, whatsappNumber } from "@/data/siteContent";
import { aiPlan, allPlans, formatNumber, formatTokens, formatValidity, pricingCopy, tokenPlans } from "@/data/pricing";
import { apiCatalog, apiStore, gatewayFaqs } from "@/data/products";
import { canonicalPath, getMetadata, getPost } from "../../scripts/seo-base.mjs";

export type PageSeo = { title: string; description: string; keyword: string; image: string };
export type Breadcrumb = { name: string; path: string };

export type HeadProps = {
  path: string;
  image?: string;
  noindex?: boolean;
  planFaqs?: typeof pricingFaqs;
  seo?: PageSeo;
  breadcrumb?: Breadcrumb[];
};

const organization = {
  "@type": "Organization", "@id": `${siteUrl}/#organization`,
  name: siteName, alternateName: "Orvix", url: `${siteUrl}/`,
  logo: `${siteUrl}/logo.png`, image: `${siteUrl}/og.jpg`,
  description: getMetadata("/").description,
  sameAs: [
    "https://www.instagram.com/orvix_id",
    "https://www.linkedin.com/company/orvix-cloud-platform",
  ],
  parentOrganization: { "@id": "https://algonetwork.id/#organization" },
  telephone: `+${whatsappNumber}`, email: emailPlaceholder,
  // City and country only (founder, 15 Oct 2026); no street address is published.
  address: { "@type": "PostalAddress", addressLocality: "Jakarta", addressCountry: "ID" },
};
const website = {
  "@type": "WebSite", "@id": `${siteUrl}/#website`, name: siteName,
  url: `${siteUrl}/`, inLanguage: "id-ID", publisher: { "@id": organization["@id"] },
};

function pricingProducts(path: string, canonical: string, image: string) {
  const plans = {
    "/harga": allPlans,
    "/ai-plan": [aiPlan],
    "/token-plan": tokenPlans,
  }[path] ?? [];
  return plans.map((plan) => {
    const variants = tokenPlans.find((token) => token.id === plan.id)?.variants ?? [plan];
    const detail = plan.id === aiPlan.id ? `${pricingCopy.fairUse} ${aiPlan.lineupNote}` : pricingCopy.tokenRate;
    return {
      "@type": "Product", "@id": `${canonical}#${plan.id}`,
      name: plan.name, description: `${plan.audience} ${plan.id === aiPlan.id ? detail : ""}`.trim(),
      image, brand: { "@type": "Brand", name: "Orvix" },
      offers: variants.map((variant) => {
        const quota = variant.tokens !== null ? formatTokens(variant.tokens) : plan.credits !== null ? `${formatNumber(plan.credits)} kredit` : "Fair use";
        return {
          "@type": "Offer", "@id": `${canonical}#${plan.id}-${variant.id}-offer`,
          name: `${plan.name} — ${quota} · ${formatValidity(variant.validityDays)}`,
          description: `${quota}. ${formatValidity(variant.validityDays)}. ${plan.category === "token" || plan.category === "ai" ? detail : plan.audience} ${pricingCopy.footnote}`,
          price: plan.priceIdr, priceCurrency: "IDR", url: plan.platformUrl,
          availability: "https://schema.org/InStock", seller: { "@id": organization["@id"] },
        };
      }),
    };
  });
}

/** Title, meta, canonical and the single JSON-LD graph for one page. */
export function pageHead({ path, image, noindex = false, planFaqs, seo, breadcrumb }: HeadProps) {
  const pathname = noindex ? "/404" : canonicalPath(path);
  const meta = seo ?? getMetadata(pathname);
  const canonical = `${siteUrl}${pathname}`;
  const ogImage = image ?? `${siteUrl}${meta.image}`;
  const post = noindex ? undefined : getPost(pathname);
  const type = post ? "article" : "website";
  const api = apiCatalog.find((item) => item.path === pathname);
  const breadcrumbItems = (breadcrumb ?? []).map((item) => ({ name: item.name, item: `${siteUrl}${item.path}` }));
  const items = seo ? [] : [{ name: "Beranda", item: `${siteUrl}/` }];
  if (!seo && pathname.startsWith("/services/")) items.push({ name: "Layanan enterprise", item: `${siteUrl}/layanan` });
  if (api || pathname === "/api-store/privasi") items.push({ name: "API Store", item: `${siteUrl}/api-store` });
  if (post) items.push({ name: "Blog", item: `${siteUrl}/blog` });
  if (!seo) items.push({ name: meta.title, item: canonical });
  const pageFaqs = planFaqs ?? (pathname === "/" ? faqs : pathname === "/harga" ? pricingFaqs : pathname === "/ai-gateway" ? gatewayFaqs : []);
  const graph = [
    // Define each referenced entity once in this page's graph; no global shell graph.
    ...(!noindex ? [organization, website] : []),
    {
      "@type": "WebPage", "@id": `${canonical}#webpage`, name: meta.title,
      description: meta.description, url: canonical, inLanguage: "id-ID",
      ...(!noindex ? { isPartOf: { "@id": website["@id"] } } : {}),
      primaryImageOfPage: { "@type": "ImageObject", url: ogImage, width: 1200, height: 630 },
    },
    ...(!noindex && (pathname !== "/" || seo) ? [{
      "@type": "BreadcrumbList", itemListElement: (seo ? breadcrumbItems : items).map((item, index) => ({ "@type": "ListItem", position: index + 1, ...item })),
    }] : []),
    ...(api?.group === "document" ? [{
      "@type": "Product", "@id": `${canonical}#product`,
      name: api.name, description: api.description, image: ogImage, url: canonical,
      mainEntityOfPage: { "@id": `${canonical}#webpage` },
      brand: { "@type": "Brand", name: "Orvix" },
      offers: [{
        "@type": "Offer", "@id": `${canonical}#offer`, name: api.name,
        description: apiStore.priceLabel, price: api.priceIdr, priceCurrency: "IDR",
        url: api.platformUrl, availability: "https://schema.org/InStock",
        seller: { "@id": organization["@id"] },
      }],
    }] : []),
    ...(post ? [{
      "@type": "BlogPosting", "@id": `${canonical}#article`, headline: post.title, description: post.description,
      url: canonical, mainEntityOfPage: { "@id": `${canonical}#webpage` }, image: ogImage, inLanguage: "id-ID",
      datePublished: post.date, dateModified: post.updated, keywords: post.keyword,
      author: { "@id": organization["@id"] }, publisher: { "@id": organization["@id"] },
    }] : []),
    ...pricingProducts(pathname, canonical, ogImage),
    ...(pageFaqs.length ? [{
      "@type": "FAQPage", "@id": `${canonical}#faq`,
      mainEntity: pageFaqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })),
    }] : []),
  ];

  return {
    title: meta.title,
    description: meta.description,
    keyword: meta.keyword,
    canonical,
    robots: noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1",
    type,
    post,
    image: ogImage,
    imageType: ogImage.endsWith(".webp") ? "image/webp" : "image/jpeg",
    jsonLd: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c"),
  };
}
