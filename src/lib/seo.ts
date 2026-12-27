import { emailPlaceholder, siteName, siteUrl, whatsappNumber } from "@/data/siteContent";
import { content, type Content } from "@/i18n/content";
import { alternatePath, localeOf } from "@/i18n/locale";
import { canonicalPath, getMetadata, getPost, indonesianPaths, plainText } from "../../scripts/seo-base.mjs";

export type PageSeo = { title: string; description: string; keyword: string; image: string };
export type Breadcrumb = { name: string; path: string };

export type HeadProps = {
  path: string;
  image?: string;
  noindex?: boolean;
  planFaqs?: Content["site"]["pricingFaqs"];
  seo?: PageSeo;
  breadcrumb?: Breadcrumb[];
};

const organizationFor = (home: string) => ({
  "@type": "Organization", "@id": `${siteUrl}/#organization`,
  name: siteName, alternateName: "Orvix", url: `${siteUrl}/`,
  logo: `${siteUrl}/logo.png`, image: `${siteUrl}/og.jpg`,
  description: getMetadata(home).description,
  sameAs: [
    "https://www.instagram.com/orvix_id",
    "https://www.linkedin.com/company/orvix-cloud-platform",
  ],
  parentOrganization: { "@id": "https://algonetwork.id/#organization" },
  telephone: `+${whatsappNumber}`, email: emailPlaceholder,
  // City and country only (founder, 15 Oct 2026); no street address is published.
  address: { "@type": "PostalAddress", addressLocality: "Jakarta", addressCountry: "ID" },
});
const websiteFor = (t: Content) => ({
  "@type": "WebSite", "@id": `${siteUrl}/#website`, name: siteName,
  url: `${siteUrl}/`, inLanguage: t.inLanguage, publisher: { "@id": `${siteUrl}/#organization` },
});

function pricingProducts(t: Content, path: string, canonical: string, image: string, seller: string) {
  const { aiPlan, codingPlan, imageCredits, pricingCopy, tokenPlans, uncensoredPlans } = t.plans;
  const { tokens: formatTokens, validity: formatValidity } = t.format;
  const plans = {
    "/harga": [...tokenPlans, aiPlan, codingPlan, imageCredits, ...uncensoredPlans],
    "/ai-plan": [aiPlan],
    "/token-plan": tokenPlans,
    "/uncensored-plan": uncensoredPlans,
  }[path] ?? [];
  return plans.map((plan) => {
    const variants = tokenPlans.find((token) => token.id === plan.id)?.variants ?? [plan];
    const detail = plan.id === aiPlan.id ? `${pricingCopy.fairUse} ${aiPlan.lineupNote}` : pricingCopy.tokenRate;
    return {
      "@type": "Product", "@id": `${canonical}#${plan.id}`,
      name: plan.name, description: `${plan.audience} ${plan.id === aiPlan.id ? detail : ""}`.trim(),
      image, brand: { "@type": "Brand", name: "Orvix" },
      offers: variants.map((variant) => {
        const quota = variant.tokens !== null ? formatTokens(variant.tokens) : plan.credits !== null ? t.format.credits(plan.credits) : t.seo.fairUse;
        return {
          "@type": "Offer", "@id": `${canonical}#${plan.id}-${variant.id}-offer`,
          name: t.seo.offerName(plan.name, quota, formatValidity(variant.validityDays)),
          description: `${quota}. ${formatValidity(variant.validityDays)}. ${plan.category === "token" || plan.category === "ai" ? detail : plan.audience} ${plan.category === "uncensored" ? "" : pricingCopy.footnote}`.trim(),
          price: plan.priceIdr, priceCurrency: "IDR", url: plan.platformUrl,
          availability: "https://schema.org/InStock", seller: { "@id": seller },
        };
      }),
    };
  });
}

/** Title, meta, canonical, language alternates and the single JSON-LD graph for one page. */
export function pageHead({ path, image, noindex = false, planFaqs, seo, breadcrumb }: HeadProps) {
  const pathname = noindex ? "/404" : canonicalPath(path);
  const locale = localeOf(pathname);
  const t = content[locale];
  const source = locale === "en" ? indonesianPaths[pathname] : pathname;
  const home = locale === "en" ? "/en" : "/";
  const url = (to: string) => `${siteUrl}${to === "/" ? "/" : to}`;
  const organization = organizationFor(home);
  const website = websiteFor(t);
  const meta = seo ?? getMetadata(pathname);
  const canonical = `${siteUrl}${pathname}`;
  const ogImage = image ?? `${siteUrl}${meta.image}`;
  const post = noindex ? undefined : getPost(pathname);
  const type = post ? "article" : "website";
  const api = t.api.catalog.find((item) => item.path === source);
  const breadcrumbItems = (breadcrumb ?? []).map((item) => ({ name: item.name, item: `${siteUrl}${item.path}` }));
  const items = seo ? [] : [{ name: t.seo.home, item: url(home) }];
  if (!seo && source.startsWith("/services/")) items.push({ name: t.seo.enterprise, item: url(locale === "en" ? "/en/services" : "/layanan") });
  if (api || source === "/api-store/privasi") items.push({ name: "API Store", item: url(locale === "en" ? "/en/api-store" : "/api-store") });
  if (source === "/uncensored-plan/ketentuan") items.push({ name: "Uncensored Plan", item: url(locale === "en" ? "/en/uncensored-plan" : "/uncensored-plan") });
  if (post) items.push({ name: "Blog", item: `${siteUrl}/blog` });
  if (!seo) items.push({ name: meta.title, item: canonical });
  const pageFaqs = planFaqs ?? (source === "/" ? t.site.faqs : source === "/harga" ? t.site.pricingFaqs : source === "/ai-gateway" ? t.products.gatewayFaqs : []);
  const other = noindex || seo ? null : alternatePath(pathname);
  const pair = other && (locale === "en" ? { id: other, en: pathname } : { id: pathname, en: other });
  const graph = [
    // Define each referenced entity once in this page's graph; no global shell graph.
    ...(!noindex ? [organization, website] : []),
    {
      "@type": "WebPage", "@id": `${canonical}#webpage`, name: meta.title,
      description: meta.description, url: canonical, inLanguage: t.inLanguage,
      ...(!noindex ? { isPartOf: { "@id": website["@id"] } } : {}),
      primaryImageOfPage: { "@type": "ImageObject", url: ogImage, width: 1200, height: 630 },
    },
    ...(!noindex && (source !== "/" || seo) ? [{
      "@type": "BreadcrumbList", itemListElement: (seo ? breadcrumbItems : items).map((item, index) => ({ "@type": "ListItem", position: index + 1, ...item })),
    }] : []),
    ...(api?.group === "document" ? [{
      "@type": "Product", "@id": `${canonical}#product`,
      name: api.name, description: plainText(api.description), image: ogImage, url: canonical,
      mainEntityOfPage: { "@id": `${canonical}#webpage` },
      brand: { "@type": "Brand", name: "Orvix" },
      offers: [{
        "@type": "Offer", "@id": `${canonical}#offer`, name: api.name,
        description: t.api.store.priceLabel, price: api.priceIdr, priceCurrency: "IDR",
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
    ...pricingProducts(t, source, canonical, ogImage, organization["@id"]),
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
    alternates: pair ? [["id", url(pair.id)], ["en", url(pair.en)], ["x-default", url(pair.en)]] : [],
    robots: noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1",
    type,
    post,
    image: ogImage,
    imageType: ogImage.endsWith(".webp") ? "image/webp" : "image/jpeg",
    jsonLd: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c"),
  };
}
