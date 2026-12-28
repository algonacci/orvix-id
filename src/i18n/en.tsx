import type { ReactNode } from "react";
import catalogEn from "@/data/apiCatalog.en.json";
import { extractions } from "@/data/apiExamples";
import {
  aiPlan, aiPlanModelFamilies, apiStorePricing, codingPlan, domainTldCount, imageCredits, lastVerified, modelCount, startingPriceIdr, startingPriceScope, tokenPlans, uncensoredPlans,
  type PricingPlan, type TokenPlan,
} from "@/data/pricing";
import { apiCatalog, apiStore as idApiStore, billing, codingSetup, community, dataApis, domainContent, liveProducts, roadmapProducts, type StoreApi } from "@/data/products";
import { heroContent, heroMetrics, navigation, orvixOne, packages, productNavItems, registeredDevelopers, services, whatsappText } from "@/data/siteContent";
import { indonesianPaths } from "../../scripts/seo-base.mjs";
import type { Content } from "./id";

const number = (value: number) => new Intl.NumberFormat("en-US").format(value);
const idr = (value: number) => `Rp${number(value)}`;
const tokens = (value: number) => `${number(value / 1_000_000)} million tokens`;
const validity = (days: number | null) => days === null ? "No expiry" : `${number(days)} days`;
const credits = (value: number) => `${number(value)} credits`;
const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const monthYear = (text: string) => text.replace(/^(\p{L}+)/u, (name) => new Date(2000, months.indexOf(name), 1).toLocaleString("en-US", { month: "long" }));
const asOf = monthYear(registeredDevelopers.asOf);

const pricingCopy = {
  startingPrice: `${startingPriceScope} from ${idr(startingPriceIdr)}`,
  aiPlanPrice: `${idr(aiPlan.priceIdr)} / ${validity(aiPlan.validityDays)}`,
  codingPlanPrice: `${idr(codingPlan.priceIdr)} / ${validity(codingPlan.validityDays)}`,
  imageCreditsPrice: `${idr(imageCredits.priceIdr)} = ${credits(imageCredits.credits)}`,
  tokenRate: "Tokens are used at each model's own rate; the token count of a plan does not guarantee a number of requests.",
  fairUse: `${number(aiPlan.fairUse.requestsPerMinute)} requests/minute, ${number(aiPlan.fairUse.concurrentRequests)} concurrent requests, up to ${tokens(aiPlan.fairUse.dailyTokens)} per day. Cached tokens count as ${number(aiPlan.fairUse.cachedTokenPercent)}%.`,
  footnote: `Prices as of ${lastVerified}; current prices at platform.orvix.id.`,
  currency: "Prices in rupiah. Top up your organization balance with QRIS.",
};

const audiences: Record<TokenPlan["id"], string> = {
  ember: "For trying out an AI integration with a small token bundle.",
  flame: "For project experiments, with a time-limited or a no-expiry option.",
  blaze: "For projects that need a bigger token bundle.",
  inferno: "For AI work that needs a larger token quota.",
};
const enTokenPlans: TokenPlan[] = tokenPlans.map((plan) => ({ ...plan, audience: audiences[plan.id] }));
const enAiPlan: typeof aiPlan = {
  ...aiPlan,
  audience: "For everyday AI use with clear fair use limits.",
  tagline: "All the AI you need, under fair use.",
  lineupNote: "The model lineup can change. See the current options on the platform.",
};
const enCodingPlan: typeof codingPlan = { ...codingPlan, audience: "For developers who use coding agents through plugins and the dedicated coding endpoint." };
const enImageCredits: typeof imageCredits = { ...imageCredits, audience: "For anyone who needs credits to generate images." };
const enUncensoredPlans: PricingPlan[] = uncensoredPlans.map((plan) => ({ ...plan, audience: "For anyone who only uses uncensored models. Buyers must be 18 or older." }));
const pricingGroups: { id: string; title: string; plans: PricingPlan[] }[] = [
  { id: "token", title: "Token Plan", plans: enTokenPlans },
  { id: "ai", title: "AI Plan", plans: [enAiPlan] },
  { id: "coding", title: "Coding Plan", plans: [enCodingPlan] },
  { id: "image", title: "Image Credits", plans: [enImageCredits] },
];

const variantChoice = "At the same price, the time-limited variant gives you more tokens with a deadline. The no-expiry variant gives you fewer tokens that you can use whenever you like.";
const combinedPlans = "When your AI Plan daily quota runs out, the next requests use your active Token Plan. Your credit balance is not charged.";
const planChoice = "Choose AI Plan if you use AI every day. Choose Token Plan if work comes in now and then, or if you want to buy quota for a single project.";
const tokenIntro = {
  title: `AI token plans from ${idr(startingPriceIdr)}`,
  summary: "Pay once in rupiah. Spend the tokens on any model in the Orvix lineup.",
  variants: variantChoice,
  billing: "A token is a unit of text that an AI model processes. " + pricingCopy.tokenRate,
  validity: "Validity sets how long you can use the quota. On a time-limited plan, use your tokens before the active period ends.",
  purchase: "Sign in to the Orvix platform, choose the plan and its variant, then pay from your organization balance. Top up first if you need to.",
};
const termOnly = enTokenPlans.filter((plan) => plan.variants.every((variant) => variant.validityDays !== null));
const uncensoredPlanFaqs = [
  { question: "Do uncensored models answer every request?", answer: "No. These models refuse less often, but model providers can still filter or refuse some requests. The Orvix usage rules also still apply." },
  { question: "What happens when the quota runs out?", answer: "The next requests are paid from your active Token Plan, then from Orvix Credits. You can also buy Uncensored Plan again at any time." },
  { question: "I already have a Token Plan. Which quota is used first?", answer: "For the three uncensored models, your Uncensored Plan quota is used first. Requests to other models do not reduce this quota." },
  { question: "Can I use leftover quota after the plan ends?", answer: "No. Leftover quota expires when the plan period ends. If you bought two plans, the quota that ends first is used first." },
  { question: "How do I pay?", answer: "Top up your organization balance with QRIS on the Orvix platform, then buy the plan from that balance. You need to read and accept the usage rules before you buy." },
  { question: "Where are my requests sent?", answer: "Requests are passed to third-party model providers for processing. Do not send other people's personal data without their permission." },
];
const tokenPlanFaqs = [
  { question: "Does every plan have a no-expiry option?", answer: `${termOnly.map((plan) => plan.name).join(", ")} only comes as a time-limited variant. ${variantChoice}` },
  { question: "Can I combine the quota of both variants?", answer: "When you buy a plan, you receive the quota of the variant you chose only." },
  { question: "How many requests can I send?", answer: pricingCopy.tokenRate },
  { question: "Can I use Token Plan together with AI Plan?", answer: `Yes. ${combinedPlans}` },
  { question: "Where can I buy a Token Plan?", answer: tokenIntro.purchase },
];

const apiStore = {
  ...idApiStore,
  priceLabel: `${idr(apiStorePricing.pricePerSuccessIdr)} per successful extraction`,
  description: `Turn [[KTP]] photos (Indonesian ID cards), [[NPWP]] tax cards, and PDF CVs into JSON. For Indonesian data, pick from ${number(dataApis.length)} free APIs, from regions to universities.`,
};

const productCopy: Record<string, { tagline: string; description: string; points: string[] }> = {
  "ai-gateway": { tagline: "One API key for many models.", description: `Access ${number(modelCount)} models through an OpenAI-compatible API, with automatic failover and usage per project.`, points: ["OpenAI-compatible", "Automatic failover", "orvix/auto"] },
  "token-plan": { tagline: pricingCopy.startingPrice, description: "Token bundles in rupiah. Usage follows the rate of the model you pick.", points: ["Plans with a validity period", "No-expiry option", "Per-model rates"] },
  "ai-plan": { tagline: enAiPlan.tagline, description: `${pricingCopy.aiPlanPrice}. ${pricingCopy.fairUse}`, points: ["Fair use", enAiPlan.lineupNote] },
  "coding-plan": { tagline: "A plan built for coding agents.", description: `${tokens(codingPlan.tokens)} through a dedicated coding endpoint.`, points: ["OpenCode", "Pi", "omp"] },
  "image-credits": { tagline: "Credits for image generation.", description: pricingCopy.imageCreditsPrice, points: liveProducts.find((product) => product.id === "image-credits")!.points },
  "api-store": { tagline: "Document extraction and Indonesian data.", description: apiStore.description, points: [apiStore.priceLabel, "Free data APIs"] },
  domain: { tagline: "Register domains from your Orvix balance.", description: `A choice of ${number(domainTldCount)} TLDs. Check current prices on the platform.`, points: ["Paid from your Orvix balance", "Managed in your Orvix account"] },
};
const enLiveProducts = liveProducts.map((product) => ({ ...product, ...productCopy[product.id] }));
const enRoadmapProducts = roadmapProducts.map((product) => ({ ...product, tagline: "Coming soon", description: "On the Orvix Cloud Platform roadmap. Not available for use yet." }));
const navLabels: Record<string, string> = { "/ai-plan": "AI Plan (in Indonesian)" };
const enProductNavItems = productNavItems.map((item) => ({ ...item, label: navLabels[item.path] ?? item.label }));

const catalog: StoreApi[] = apiCatalog.map((api) => ({ ...api, ...{ ...catalogEn.document, ...catalogEn.data }[api.id] }));

const extractionCopy: Record<keyof typeof extractions, Pick<(typeof extractions)["ktp-ocr"], "fields" | "disclaimer" | "questions"> & { corrections?: string }> = {
  "ktp-ocr": {
    fields: "data.ktp holds the NIK (national identity number), name, place and date of birth, sex, blood type, address down to RT/RW (neighborhood units), religion, marital status, occupation, citizenship, validity, and place and date of issue. Values are text or null. Dates use the YYYY-MM-DD format.",
    disclaimer: "KTP OCR reads what is printed on the card. It does not verify identity, access [[Dukcapil]] (the civil registry), or perform KYC.",
    corrections: "region names",
    questions: [
      { question: "How should I prepare a KTP photo?", answer: "Make sure the whole card is in the frame and well lit. Check the file type and size before you upload it." },
      { question: "When does a result need a manual check?", answer: "If needs_review is true, compare the fields flagged in warnings with the card photo before you use the result." },
      { question: "Do rejected photos still count?", answer: "The charge is refunded. Photos that do not show a KTP or cannot be read still count toward the rejected image limit." },
    ],
  },
  "npwp-ocr": {
    fields: "data.npwp holds the NPWP number, name, NIK, street, RT, RW, village, district, regency or city, province, and KPP (tax office). Values are text or null. alamat_baris keeps the address lines as printed on the card.",
    disclaimer: "NPWP OCR reads the card without accessing [[DJP]] (the tax authority), checking tax status, or performing KYC.",
    corrections: "address or KPP",
    questions: [
      { question: "Where do the NPWP and NIK details come from?", answer: "The API works from the numbers on the card to fill detail.npwp and detail.nik. If a number is missing or malformed, the details for that number are null." },
      { question: "Can I see the address as printed?", answer: "Yes. Read alamat_baris for the original lines and koreksi to review changes to the address or KPP." },
      { question: "Is the rejection limit shared with KTP OCR?", answer: "No. Each organization has a separate rejected image count for each OCR product." },
    ],
  },
  "cv-extractor": {
    fields: "data.cv holds the full name, job title, contact details, location, summary, links, skills, work history, and education. Other sections go into extra under their original headings. data.text holds the text read from the PDF.",
    disclaimer: "CV Extractor structures the content of a CV without verifying identity or performing KYC.",
    questions: [
      { question: "Can scanned CVs be processed?", answer: "The PDF needs a text layer. If the file only contains scanned images, the API returns 422 empty_pdf_text and the full charge is refunded." },
      { question: "What if a candidate does not list a degree?", answer: "The degree field is only filled when a degree is stated explicitly. Missing information is marked with null, an empty object, or an empty list, depending on the field type." },
      { question: "Where do sections such as certifications go?", answer: "Sections that do not match a standard field are kept in extra in the JSON result, together with the section heading from the CV." },
    ],
  },
};
const enExtractions = Object.fromEntries(Object.entries(extractions).map(([id, extraction]) => {
  const { corrections, ...copy } = extractionCopy[id as keyof typeof extractions];
  return [id, { ...extraction, ...copy, ...(extraction.image ? { image: { ...extraction.image, corrections } } : {}) }];
})) as typeof extractions;

const serviceCopy: Record<string, Pick<(typeof services)[number], "summary" | "intro" | "deliverables" | "useCases"> & { title?: string; shortTitle?: string; tech?: string[] }> = {
  "managed-cloud": {
    summary: "Run servers, access, patching, monitoring, and routine operations for business workloads.",
    intro: "Talk to us about managing servers, access, patching, and monitoring to match how your team operates.",
    deliverables: [
      "Provisioning of VPS, cloud servers, Linux instances, storage, and tidy administrative access",
      "Baseline hardening, patch management, user access reviews, and system housekeeping",
      "Reverse proxy, SSL, basic firewall setup, and operations documentation",
      "Monthly maintenance support for server health, capacity, and minor changes",
    ],
    useCases: [
      "Company websites and business landing pages",
      "Internal applications that need a stable server",
      "Early to mid-stage SaaS",
      "Business workloads that need monthly managed support",
    ],
  },
  "cloud-migration": {
    shortTitle: "Migration",
    summary: "Plan the move of websites, applications, databases, and files to fit your capacity needs.",
    intro: "Migration happens in stages, with attention to downtime, data integrity, and cutover readiness.",
    deliverables: [
      "Assessment of workloads, dependencies, storage, databases, and application traffic",
      "Migration planning from old hosting, an old VPS, or on-premise servers",
      "Cutover plan, testing, access validation, and post-migration documentation",
      "Initial tuning after migration for performance, backup, and monitoring",
    ],
    useCases: [
      "Moving a company website to a new VPS or cloud",
      "Moving an ERP or internal application to a more modern environment",
      "Planning the consolidation of several old servers",
      "Replatforming to fit capacity and operational needs",
    ],
  },
  "managed-hosting": {
    summary: "Managed hosting for business websites, panels, email, DNS, SSL, and light deployments.",
    intro: "A good fit for businesses that want hosting looked after, without handling domains, certificates, and basic operations themselves.",
    deliverables: [
      "Domain, DNS, SSL, mail routing, and hosting panel setup as needed",
      "Managed deployment for company websites, CMSs, or business web apps",
      "Routine backups, basic updates, and hosting capacity checks",
      "Cloudflare integration for protection, caching, and DNS management",
    ],
    useCases: [
      "Company profile websites and campaign microsites",
      "Internal portals or light admin applications",
      "Business email hosting and domain management",
      "Hosting that needs more consistent security and maintenance",
    ],
  },
  "devops-cicd": {
    summary: "Set up deployment pipelines, staging, container workflows, and a more consistent release process.",
    intro: "Orvix.id helps teams cut down manual deployment and make releases more consistent.",
    deliverables: [
      "Git-based deployment, CI/CD pipeline, and staging environment setup",
      "Containerization with Docker plus image build and release workflows",
      "Secret handling, environment management, and standardized deployments",
      "Runbook documentation for release, rollback, and basic incident procedures",
    ],
    useCases: [
      "Developer teams that still deploy to servers by hand",
      "SaaS applications that need a more orderly release process",
      "ERPs or internal applications that change often",
      "Multi-environment projects that need approvals and rollback",
    ],
  },
  "backup-disaster-recovery": {
    summary: "A backup strategy for servers, databases, files, and object storage to reduce the risk of data loss.",
    intro: "Good backup is more than having a copy of your data. It also needs restore and recovery procedures that actually work.",
    deliverables: [
      "Backup design for files, databases, VMs, and critical applications",
      "Local, offsite, and object storage retention for backup copies",
      "Regular restore verification and recovery checklists",
      "A basic disaster recovery plan for server failures, human error, or ransomware incidents",
    ],
    useCases: [
      "Backups for application servers and business databases",
      "Companies with critical operational files",
      "Cloud environments that need offsite copies",
      "Businesses that want to reduce the risk of long downtime",
    ],
  },
  "monitoring-security": {
    summary: "Uptime, resource, and log monitoring, alerting, hardening, firewalls, and access reviews.",
    intro: "Talk to us about your monitoring needs and security baseline, including logs, alerts, access, and public ports.",
    deliverables: [
      "Uptime and resource monitoring for servers, applications, and key services",
      "Alerting, log collection, and basic observability dashboards",
      "Linux server hardening, public port reviews, firewalls, and access policy",
      "Cloudflare layer setup, SSL hygiene, and basic workload security practices",
    ],
    useCases: [
      "Business applications that need better operational visibility",
      "Public servers that need a tidier security baseline",
      "Internal teams that want monthly technical reporting",
      "Workloads that need performance monitoring and basic security together",
    ],
  },
  "private-hybrid-cloud": {
    summary: "Virtualization, private cloud, and cloud-to-on-prem integration for internal needs.",
    intro: "This service suits businesses that need more control over data, local resources, or connectivity between environments.",
    deliverables: [
      "Virtualization and private cloud planning based on Proxmox or a similar stack",
      "Integration of on-premise workloads with VPS, object storage, or public cloud",
      "Access segmentation, backup, and hybrid connectivity design",
      "Consolidation of internal servers so they are easier to maintain and grow",
    ],
    useCases: [
      "Internal servers at an office or factory",
      "ERPs that need a mix of local resources and public cloud",
      "Multi-branch businesses that sync certain services",
      "Companies that want private cloud in stages without a full migration",
    ],
  },
  "ai-saas-infrastructure": {
    summary: "Deployment and management of infrastructure for AI, SaaS, ERP, and business systems that need the right compute, database, storage, and observability.",
    intro: "We help businesses prepare the technical foundation for modern applications, from API services, workers, databases, queues, and storage to their deployment environment.",
    deliverables: [
      "Compute, database, storage, and network planning for AI or SaaS workloads",
      "Container-based deployment of applications, API backends, dashboards, and supporting services",
      "Database, storage, and capacity planning on enterprise project infrastructure",
      "Environment maintenance for ERPs, internal SaaS, or AI applications that keep growing",
    ],
    useCases: [
      "AI application infrastructure",
      "Internal company ERP and SaaS",
      "Platforms with separate workers, queues, and databases",
      "Businesses that need an infrastructure partner for their growth phase",
    ],
  },
};
const enServices = services.map((service) => ({ ...service, ...serviceCopy[service.slug] }));
const packageCopy = [
  { summary: "For businesses that want to start deploying to the cloud on a tidy foundation.", features: ["Initial cloud/server setup", "Domain, DNS, SSL baseline", "Basic security hardening", "Website/app deployment"] },
  { summary: "For application servers that need routine maintenance.", features: ["Monthly server maintenance", "Basic monitoring and backup", "Patching & access review", "Minor operational support"] },
  { summary: "For business workloads that need more disciplined reliability and security.", features: ["Managed cloud operation", "Monitoring & security baseline", "Backup & recovery workflow", "Monthly reporting"] },
  { summary: "For businesses that connect cloud, internal servers, and private platforms.", features: ["Hybrid architecture planning", "Proxmox/virtualization setup", "Cloud-to-on-prem integration", "Backup & access segmentation"] },
  { summary: "For SaaS, ERP, multi-service deployments, or AI workloads.", features: ["Custom architecture", "CI/CD & container workflow", "Database/storage management within the enterprise project scope", "Support scope to fit your needs"] },
];
const enPackages = packages.map((pkg, index) => ({ ...pkg, ...packageCopy[index] }));

const pricingFaqs = [
  { question: "What is a token, and how is usage counted?", answer: `A token is a unit of text that an AI model processes. ${pricingCopy.tokenRate}` },
  { question: "How do Token Plan, AI Plan, and Coding Plan differ?", answer: `Token Plan is a token bundle charged at each model's usage rate. AI Plan runs for ${validity(aiPlan.validityDays)} under fair use. Coding Plan gives you ${tokens(codingPlan.tokens)} for ${validity(codingPlan.validityDays)} for coding agents through plugins and a dedicated endpoint.` },
  { question: "Is AI Plan really unlimited?", answer: `All the AI you need still follows fair use: ${pricingCopy.fairUse} ${enAiPlan.lineupNote}` },
  { question: "Do tokens expire?", answer: "Token Plan bundles have a validity period. Flame, Blaze, and Inferno also come with a no-expiry option that has a different quota at the same plan price. Pick the variant that suits you on the platform." },
  { question: "How do I pay?", answer: "Top up a rupiah balance per organization with QRIS on the platform. Plan prices are shown in rupiah, so you never have to convert plan prices from a foreign currency." },
];
const faqs = [
  ...pricingFaqs,
  { question: "Is the API compatible with OpenAI?", answer: "Yes. AI Gateway provides an OpenAI-compatible API. See the Orvix documentation for integration settings and model options." },
  { question: "How is the platform different from enterprise services?", answer: "The platform offers AI Gateway, AI and coding plans, Image Credits, API Store, and domains. Enterprise services are a discussion track for migration, internal servers, and custom architecture, scoped per project." },
  { question: "Are Managed Database and Deploy available yet?", answer: "Not yet. Both are still on the roadmap and marked Coming soon. See the roadmap section for products that are not available yet." },
];

const whatsappLink = (topic?: string) => whatsappText(topic ? `Hi Orvix, I have a question about ${topic}.` : "Hi Orvix, I have a question.");
function whatsappTopic(path: string) {
  const clean = indonesianPaths[path.replace(/\/+$/, "") || "/"];
  if (clean === "/api-store/privasi") return "API Store data privacy";
  if (clean === "/uncensored-plan" || clean === "/uncensored-plan/ketentuan") return "Uncensored Plan";
  if (clean === "/layanan") return "Orvix enterprise services";
  return services.find((service) => service.path === clean)?.title
    ?? apiCatalog.find((api) => api.path === clean)?.name
    ?? liveProducts.find((product) => product.path === clean && product.id !== "image-credits")?.name;
}

const navItems = [
  { label: "Pricing", path: "/harga" },
  { label: "Services", path: "/layanan" },
  { label: "About", path: "/tentang" },
  { label: "Contact", path: "/kontak" },
];

export const en: Content = {
  htmlLang: "en",
  ogLocale: "en_US",
  inLanguage: "en-US",
  format: { number, idr, tokens, validity, credits },
  whatsapp: {
    link: whatsappLink,
    topic: whatsappTopic,
    quote: (name: string) => `Hi Orvix, I would like a quote for ${name} at high volume.\nEstimated volume per month: … documents.`,
  },
  common: {
    inIndonesian: " (in Indonesian)",
  },
  nav: {
    label: "Main navigation",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    productsLabel: "Products",
    products: enProductNavItems,
    items: navItems,
    login: { label: "Sign in", url: navigation.login.url },
    switchShort: "ID",
    switchLabel: "Bahasa Indonesia",
    switchLang: "id",
  },
  footer: {
    blurb: "A cloud platform for developers in Indonesia: AI Gateway, AI and coding plans, Indonesian data APIs, and domains. Enterprise services for needs that call for hands-on work.",
    navigation: "Navigation",
    items: [...navItems, { label: "Blog (in Indonesian)", path: "/blog" }],
    wilayah: "Indonesian regions directory (in Indonesian)",
    holidays: "National holidays calendar (in Indonesian)",
    cekNik: "NIK structure check (in Indonesian)",
    banks: "Bank and SWIFT codes (in Indonesian)",
    kbli: "KBLI 2025 business codes (in Indonesian)",
    platform: "Platform",
    billing: "Rupiah balance, top up with QRIS",
    copyright: `© ${lastVerified.slice(0, 4)} Orvix.id`,
    privacy: "API Store privacy",
    uncensoredTerms: "Uncensored Plan terms",
  },
  seo: {
    home: "Home",
    enterprise: "Enterprise services",
    offerName: (plan: string, quota: string, term: string) => `${plan}: ${quota} · ${term}`,
    fairUse: "Fair use",
  },
  plans: {
    pricingCopy,
    tokenPlans: enTokenPlans,
    aiPlan: enAiPlan,
    codingPlan: enCodingPlan,
    imageCredits: enImageCredits,
    uncensoredPlans: enUncensoredPlans,
    pricingGroups,
    aiPlanModelFamilies,
    tokenIntro,
    planChoice,
    combinedPlans,
    tokenPlanFaqs,
    uncensoredPlanFaqs,
  },
  products: {
    liveProducts: enLiveProducts,
    roadmapProducts: enRoadmapProducts,
    productNavItems: enProductNavItems,
    roadmapIntro: "Coming soon. The products below are still on the roadmap and not available for use yet.",
    billing: { ...billing, title: "Rupiah balance per organization", description: "Top up with QRIS. Manage organizations, projects, and members on the Orvix platform.", features: ["Balance per organization", "QRIS top-up", "Organizations, projects, and members"] },
    community: { ...community, description: "Orvix sponsors tokens for builders in this community campaign." },
    codingIntro: "A coding agent is an AI assistant that helps you work on code from your development tools. Coding Plan is used through plugins on a dedicated coding endpoint.",
    codingSetup: { ...codingSetup, description: "Open the Coding page on the platform and follow the plugin guide for the tool you use." },
    domainContent: { ...domainContent, description: "Register domains with your Orvix balance and manage them in the same account.", priceNote: "Domain prices follow the registrar. Check current prices on the platform." },
    gatewayFeatures: [
      { title: "OpenAI-compatible", description: "Use the OpenAI-compatible API pattern to reach models with your Orvix API key." },
      { title: "Automatic failover", description: "The gateway can switch routes when a route fails." },
      { title: "orvix/auto", description: "Let the gateway pick the model through orvix/auto." },
      { title: "Bring your own key", description: "Use the BYOK option to bring your own API key." },
      { title: "Playground", description: "Try models in the playground before you build them into your app." },
      { title: "Usage per project", description: "See AI usage broken down by project." },
    ],
    gatewayFaqs: [
      { question: "How do I start using Orvix AI Gateway?", answer: "Create an API key on the Orvix platform, then use the base URL listed in the quickstart. You can use the OpenAI SDK as in the JavaScript example on this page." },
      { question: "How is failover different from automatic model selection?", answer: "Failover tries another route when a route fails. Automatic model selection picks a model based on the request, and the name of the model used appears in the response." },
      { question: "Can I use an API key from my own model provider?", answer: "Yes. For BYOK, add your own API key on the platform, then use the model's original ID without the orvix/ prefix. Managed models use the orvix/ prefix." },
      { question: "Where can I try models and see which ones are available?", answer: "Use the playground to try models. The model catalog on the platform shows the models and IDs available to your project." },
    ],
  },
  api: {
    catalog,
    documentApis: catalog.filter((api) => api.group === "document"),
    dataApis: catalog.filter((api) => api.group === "data"),
    store: apiStore,
    extractions: enExtractions,
  },
  site: {
    heroContent: { ...heroContent, headline: "Access AI, build your app.", description: `One API key for ${number(modelCount)} models with rupiah billing, built in Indonesia.`, primaryCta: { ...heroContent.primaryCta, label: "Sign up free" }, secondaryCta: { ...heroContent.secondaryCta, label: "See pricing" } },
    heroMetrics: [
      { ...heroMetrics[0], value: `${number(modelCount)} models`, label: "AI Gateway", detail: "Text and image models through your Orvix API key." },
      { ...heroMetrics[1], value: "OpenAI-compatible", label: "API integration", detail: "Use the OpenAI-compatible API pattern." },
      { ...heroMetrics[2], value: "Rupiah", label: "Organization balance", detail: "Top up with QRIS." },
      { ...heroMetrics[3], value: `${number(registeredDevelopers.count)} developers`, label: `Registered, ${asOf}`, detail: `Accounts registered on Orvix as of ${asOf}.` },
    ],
    orvixOne: { ...orvixOne, label: "New", description: `An AI assistant for everyone, right in your browser. Free for 20 messages a day; One Plus is ${idr(79_000)} / 30 days for premium models.`, ctaLabel: "Try it free" },
    enterpriseIntro: "Need help with internal servers, a migration, or a hybrid architecture? Talk through your enterprise needs with the Orvix team. Scope, support, and operational targets are agreed per project.",
    enterpriseScopeNote: "Enterprise services are delivered within a project scope we agree on together. This list is not a list of self-serve Orvix Cloud Platform features.",
    finalCta: "Start with AI Gateway, AI and coding plans, API Store, or domains on the platform. Contact the Orvix team to discuss enterprise needs.",
    contactCopy: "Starting on the platform, or need an enterprise setup? Tell us about your application, your workload, and the problems you are running into.",
    faqs,
    pricingFaqs,
    services: enServices,
    packages: enPackages,
  },
  hero: {
    headlineStart: "Access AI,",
    headlineEnd: "build your app.",
    note: "Sign-up is free. Usage follows the plan and rates you choose.",
    windowTitle: "One door to AI",
    windowSubtitle: "An OpenAI-compatible API for your app",
    config: "Integration settings",
    openPlatform: "Open the platform",
  },
  home: {
    platformTitle: "Connect your app to AI models.",
    platformCopy: (model: ReactNode) => <>Use an integration pattern you already know, switch routes when needed, and let {model} choose the model.</>,
    platformMore: "Explore AI Gateway",
    seeAiPlan: "See AI Plan (in Indonesian)",
    familiesTitle: "Model families",
    familiesSubtitle: "Text and image models through AI Gateway.",
    codingTitle: "AI for your coding workflow.",
    codingMore: "Explore Coding Plan",
    codingTokens: (amount: string) => `${amount} for coding agents.`,
    codingGuide: "Plugin guide on the platform",
    apiStoreTitle: "Document extraction and Indonesian data",
    apiStoreMore: "Explore API Store",
    domainTitle: "A name for your idea. The same balance.",
    domainMore: "See domain registration",
    domainExamples: "Example extensions",
    domainExamplesSubtitle: "Pick a name for your project.",
    enterpriseTitle: "Need hands-on help?",
    enterpriseMore: "See enterprise services",
    enterpriseWhatsapp: "Talk on WhatsApp",
    roadmapEyebrow: "Coming soon",
    roadmapTitle: "On the Orvix Cloud Platform roadmap.",
    faqTitle: "Answers before you start.",
    faqCopy: "About tokens, AI plans, payment, and the products available today.",
    faqAsk: "Ask on WhatsApp",
    ctaTitle: "Start building with Orvix.",
    ctaSubtitle: "Start with one API key.",
    ctaSignup: "Sign up free",
    ctaContact: "Contact the team",
  },
  layout: {
    productNav: "Product pages",
    pricing: "Pricing",
  },
  cards: {
    perExtraction: "per successful extraction",
    free: "Free",
    sharedQuota: (calls: string, hours: number) => `Hospitals and universities share a quota of ${calls} calls per organization in a rolling ${hours}-hour window.`,
  },
  pricing: {
    title: "AI token and Orvix plan pricing",
    description: "Pick a plan that matches how you use AI: a token quota, everyday use under fair use, coding agents, or image generation.",
    topUp: (method: string) => <>Top up with {method}</>,
    tokenIntro: "For when you want to pick a quota that fits, with a validity period or no expiry.",
    tokenVariants: "The price applies to the one variant you choose. Time-limited and no-expiry variants have different quotas; they are not a combined quota.",
    compareVariants: "Compare Token Plan variants →",
    cheapTitle: "How do I pick cheap AI tokens for testing?",
    cheapCopy: (plan: string, price: string, amount: string, term: string) => <>Start with {plan} at {price} for {amount} over {term}. You can test an integration on a small budget and top up your rupiah balance with QRIS. If you only test now and then, consider a no-expiry plan so the rest of your quota stays usable.</>,
    expiring: "With a validity period",
    noExpiry: "No expiry",
    term: (variant: { validityDays: number | null }) => variant.validityDays === null ? "Does not expire" : `Valid for ${validity(variant.validityDays)}`,
    noExpiryMissing: "A no-expiry option is not available for this plan.",
    choose: (name: string) => `Choose ${name}`,
    chooseAiPlan: "AI Plan details (in Indonesian) →",
    fairUseTitle: "Fair use limits",
    fairUse: (rpm: string, concurrent: string, daily: string, cached: string) => [`${rpm} requests per minute.`, `${concurrent} concurrent requests.`, `Up to ${daily} per day.`, `Cached tokens count as ${cached}%.`],
    lineup: (families: string, note: string) => `The lineup includes ${families}, and more. ${note}`,
    forCoding: (amount: string) => `${amount} for coding`,
    pluginsFor: (plugins: string) => `Plugins are available for ${plugins}.`,
    chooseCoding: "Choose Coding Plan",
    creditsValidity: (amount: string, term: string) => `${amount} · Valid for ${term}`,
    buyImageCredits: "Buy Image Credits",
    uncensoredIntro: "A token quota that only works on the three uncensored models below.",
    uncensoredQuota: (amount: string, term: string) => `${amount} for ${term}`,
    uncensoredUsage: (cached: string) => `Input and output tokens count in full. Cached tokens count as ${cached}%. When the quota runs out, requests are paid from Token Plan, then from Orvix Credits.`,
    uncensoredMore: "See the Uncensored Plan page →",
    uncensoredRulesTitle: "Usage rules",
    uncensoredRulesIntro: "You must be 18 or older and agree to these rules before you buy.",
    uncensoredRules: [
      "Do not use this plan for violence, terrorism, weapons meant to hurt people, exploitation, or self-harm.",
      "Do not create or share sexual material involving children, or intimate content of anyone without their consent.",
      "Do not create malware, steal credentials, commit fraud, expose personal data to harm someone, or attack systems without the owner's permission.",
      "AI agents must get human approval before actions with serious effects on safety, money, or privacy, and must be stopped if they become harmful.",
      "Do not bypass safeguards, rate limits, or account suspensions.",
    ],
    uncensoredConsequence: "Violations can lead to suspension of your API key or account.",
    apiStoreCopy: (date: string, link: (label: string) => ReactNode) => <>Prices as of {date}. You only pay for successful extractions. All {link("Indonesian data APIs")} are free.</>,
    faqTitle: "Questions about plans",
  },
  tokenPlan: {
    expiring: "Time-limited",
    noExpiry: "No expiry",
    pickTitle: "Choose a validity period",
    pickLegend: "Plan validity",
    onlyTerm: (term: string, amount: string) => `Only available for ${term} with ${amount}.`,
    choose: (name: string) => `Choose ${name}`,
    showExpiring: "See the time-limited variant",
    howTitle: "How tokens work",
    versusTitle: "Token Plan or AI Plan?",
    seeAiPlan: "AI Plan details (in Indonesian) →",
    buyTitle: "How to buy a Token Plan",
    buy: "Buy on the platform",
    apiGuide: "API integration guide →",
    faqTitle: "Questions about Token Plan",
  },
  uncensoredPlan: {
    title: (price: string) => `Uncensored AI API from ${price}`,
    summary: "Uncensored Plan is a token quota for uncensored models from DeepSeek, GLM, and Qwen. Pay once in rupiah, then call the models over an OpenAI-compatible API.",
    age: "For users aged 18 or older. Usage rules apply.",
    pick: "Choose a quota",
    readTerms: "Read the terms",
    modelsLabel: "Models in Uncensored Plan",
    packagesTitle: "Two quota sizes",
    packagesCopy: "Both plans cover the same models. They differ in token count and validity. New input tokens and output tokens count one to one on all three models.",
    buy: (amount: string) => `Buy ${amount}`,
    priceNote: "Paid from your organization balance. Current prices are on platform.orvix.id.",
    whatTitle: "What is an uncensored model?",
    what: [
      "An uncensored model is a version of an AI model adjusted to refuse fewer requests. A standard model sometimes stops as soon as a topic sounds sensitive, even when the purpose is reasonable.",
      "Model providers can still filter some requests. Answers can also be wrong or inappropriate, so check them before you use them.",
    ],
    usesTitle: "When is it useful?",
    uses: [
      "Writing a novel or script with dark themes.",
      "Sorting abusive comments for content moderation.",
      "Discussing health, legal, or historical topics that standard models often refuse.",
    ],
    setupTitle: "How to use Uncensored Plan",
    setup: (baseUrl: ReactNode): ReactNode[] => [
      "Sign in to the Orvix platform and top up your organization balance with QRIS.",
      "Open the Token Plan page, find the Uncensored Plan section, accept the rules, then buy a plan.",
      <>Send requests to {baseUrl} with your Orvix API key and one of the uncensored model IDs.</>,
    ],
    apiGuide: "API integration guide →",
    compareTitle: "Uncensored Plan, Token Plan, or AI Plan?",
    compare: [
      { name: "Uncensored Plan", copy: "Only for the three uncensored models. Choose it if those models are what you came for.", path: "" },
      { name: "Token Plan", copy: "One quota for a range of models, uncensored ones included. Usage follows each model's rate.", path: "/token-plan" },
      { name: "AI Plan", copy: "A daily quota for everyday use. Uncensored models are not included.", path: "/ai-plan" },
    ],
    fullTerms: "Full Uncensored Plan terms →",
    faqTitle: "Questions about Uncensored Plan",
  },
  gateway: {
    title: "Orvix AI Gateway for developers in Indonesia",
    description: "Orvix AI Gateway gives developers access to many AI models through one API key and an OpenAI-compatible API. Try models in the playground, build them into your app, and see usage per project.",
    createKey: "Create an API key",
    quickstart: "Read the quickstart →",
    startTitle: "Start with your first request",
    startCopy: (baseUrl: ReactNode, model: ReactNode) => <>Create an API key on the platform, then use the base URL {baseUrl}. This example uses {model} so the gateway picks a model for your request.</>,
    startNote: (pkg: ReactNode, env: ReactNode) => <>Replace the placeholder in the curl command with your API key. For the JavaScript example, install the {pkg} package as described in the quickstart and set the {env} environment variable. Send requests from your application server.</>,
    docsLinks: (quickstart: ReactNode, models: ReactNode) => <>Request format: {quickstart} · Model selection: {models}.</>,
    modelsDocs: "Model documentation",
    routingTitle: "Routing, model choice, and API keys",
    failoverTitle: "Failover and model selection are different things.",
    failoverCopy: (model: ReactNode) => <>Failover tries another route when a route fails. {model} picks a model based on the request; the name of the model actually used appears in the response. Rates follow the model that was picked.</>,
    idTitle: "Model ID format.",
    idCopy: (prefix: ReactNode) => <>Managed models use the {prefix} prefix. For BYOK, add your own API key on the platform, then use the model's original ID without that prefix. See the documentation and your project catalog for the available IDs.</>,
    familiesTitle: "Model families",
    familiesCopy: "Pick the model that fits the job. The current catalog and IDs are on the platform.",
    text: "Text",
    image: "Image",
    compare: "Compare plans",
    catalog: "Browse the model catalog",
    playground: "Try it in the playground",
    faqTitle: "Frequently asked questions",
  },
  coding: {
    title: "Coding Plan for coding agents",
    open: "Open Coding on the platform",
    forCoding: (amount: string) => `${amount} for coding`,
    endpointTitle: "A dedicated coding endpoint",
    endpointCopy: (endpoint: ReactNode, scope: ReactNode) => <>Coding Plan is used through the {endpoint} endpoint, with an API key that has the {scope} scope. The Orvix plugin sets up the endpoint and sessions for you.</>,
    choose: "Choose Coding Plan",
    pluginsTitle: "Install the plugin in your coding agent",
    pluginsCopy: "One command for the tool you use. The plugin connects your coding agent to the Orvix coding endpoint and keeps the session on the same route so the prompt cache gets used.",
    setupTitle: "Get started with Coding Plan",
    stepBuy: (link: (label: string) => ReactNode) => <>Buy Coding Plan on the {link("Coding page")}.</>,
    stepKey: (scope: ReactNode) => <>Create an API key with the {scope} scope, then store it in your environment:</>,
    stepPlugin: "Install the plugin for your coding agent (see above), then pick an Orvix model inside that agent.",
  },
  domain: {
    title: "Domains in your Orvix account",
    search: "Search domains on the platform",
    tldTitle: "Domain extensions",
    tldCopy: (count: string) => `${count} TLDs are available. Here are some of the options you can search for on the platform.`,
    balanceTitle: "Pay from your Orvix balance",
    openBalance: "Open organization balance",
    accountTitle: "Manage everything in one account",
    accountCopy: "Domain registration and management are available in your Orvix account. Open the Domain page to check available domains and current prices.",
    priceNote: "Domain prices can change. Check the price on the platform before you register.",
    openDomain: "Open the Domain page",
  },
  apiStore: {
    title: "Document extraction and Indonesian data APIs",
    tryPlatform: "Try it on the platform",
    docs: "API Store documentation →",
    documentTitle: "Document extraction",
    documentCopy: "Pay from your organization balance. If an extraction fails, Orvix refunds the full charge. Document content is not stored.",
    privacyLink: "Read about API Store data privacy",
    dataTitle: "Indonesian data",
    dataCopy: "Use the APIs below for free with your project API key.",
    authTitle: "Authenticating requests",
    authScope: (scope: ReactNode) => <>Create an Orvix project API key with the scope listed on the product page. The {scope} scope covers all of API Store. AI, Coding, and Domains access need separate permissions.</>,
    authKey: (env: ReactNode, header: ReactNode, data: ReactNode, meta: ReactNode, code: ReactNode, type: ReactNode) => <>Keep the key in the {env} environment variable on your server. Send the header {header}. A successful response contains {data} and {meta}. On failure, check {code}, or {type} if there is no code.</>,
    authLimits: (document: number, data: number, retry: ReactNode) => <>Per API key, the default limit per minute is {document} extraction requests and {data} data requests. The two are counted separately. A custom limit on a key replaces the default. If you get HTTP 429 for the rate limit, wait the number of seconds in the {retry} header.</>,
  },
  apiProduct: {
    quote: "Need high volume? Ask for a quote",
    howTitle: (name: string) => `How to use ${name}`,
    keyCopy: (scope: ReactNode, all: ReactNode, env: ReactNode) => <>Create a project API key with the {scope} or {all} scope. Keep the key in the {env} environment variable on your server.</>,
    uploadCopy: (image: boolean, mb: number, form: ReactNode, field: ReactNode, seconds: number) => <>Send {image ? "a JPEG, PNG, or WebP photo" : "a PDF with a text layer"} of up to {mb} MB as {form}. Use the {field} field and set a timeout of at least {seconds} seconds.</>,
    source: "Data source",
    wilayah: "Browse the Indonesian region pages (in Indonesian) →",
    holidays: "See the 2027 national holiday calendar (in Indonesian)",
    cekNik: "Check NIK structure in the browser (in Indonesian)",
    kbli: "Search KBLI 2025 codes in the browser (in Indonesian)",
    docs: (name: string) => `${name} documentation →`,
    exampleRequest: "Example request · curl",
    resultTitle: "What comes back?",
    cvNote: (flag: ReactNode, text: ReactNode) => <>The CV documentation does not list a {flag} flag. Use {text} to check fields that are empty or doubtful.</>,
    reviewTitle: "When does a result need checking?",
    reviewCopy: (flag: ReactNode, value: ReactNode) => <>If there are warnings, {flag} is {value}. Have someone compare the result with the photo before you use the data.</>,
    warnings: "shows fields that failed a format or consistency check, with a code and a message.",
    corrections: (fields: string) => `records the original and replacement values for ${fields} adjusted against the reference data.`,
    references: "holds the region and NIK reference data, or an empty object when no reference is available.",
    responseLabel: "JSON response excerpt · illustrative data",
    costTitle: (name: string) => `${name} cost`,
    costCopy: "Orvix charges the organization balance when it accepts a request for processing. If processing fails, the full charge comes back, including when the connection drops before the response arrives.",
    balanceCopy: (code: ReactNode) => <>If the balance is too low, the API returns {code} before processing starts.</>,
    exampleTitle: "Example costs when every document is read successfully",
    documents: (count: string) => `${count} documents`,
    limitsTitle: (document: boolean) => `Usage limits${document ? " and privacy" : ""}`,
    defaultLimitTitle: "Default limit per API key",
    defaultLimit: (rpm: number, document: boolean, retry: ReactNode) => <>{rpm} requests per minute for the {document ? "document extraction" : "Indonesian data"} group. Free and paid calls are counted separately. A custom limit on a key replaces the default. When the rate is exceeded, the API returns HTTP 429. Wait the number of seconds in {retry}.</>,
    sharedTitle: "Shared quota",
    shared: (calls: string, hours: number, code: ReactNode) => <>Hospitals Indonesia and Universities Indonesia share {calls} calls per organization in a rolling {hours}-hour window. Once the quota runs out, the API returns {code}.</>,
    freeTitle: "Free usage",
    free: "Calls do not draw on your balance. Project usage logs cover the product, operation, status, and latency.",
    privacyTitle: "Document privacy",
    privacy: (image: boolean) => `Orvix does not store the files you upload. ${image ? "Photos are processed in memory and sent to the model to be read. " : "The PDF is opened on Orvix servers, then its text is sent to the model to be read. "}The model provider does not keep document content either. Usage logs only hold the product, operation, status, and latency. `,
    privacyLink: "Read about API Store data privacy",
    rejectedTitle: "Rejected images",
    rejected: (count: number, rejection: ReactNode, unreadable: ReactNode, code: ReactNode, retry: ReactNode) => <>Up to {count} rejections per product per organization in a rolling hour. Only the wrong card ({rejection}) or an unreadable image ({unreadable}) counts. After that, the API returns {code} with {retry}.</>,
    concurrentTitle: "Concurrent extractions",
    concurrent: (count: number, code: ReactNode, retry: ReactNode) => <>Each organization can process up to {count} images at once per product. If you get {code}, queue the next uploads and follow {retry}. Both image limits apply before the balance is charged.</>,
    free_: "Free",
    tryPlatform: "Try it on the platform",
    readDocs: "Read the documentation →",
    questionsTitle: (name: string) => `Questions about ${name}`,
    related: "Related APIs",
  },
  uncensoredTerms: {
    eyebrow: "Uncensored Plan · Terms",
    title: "Uncensored Plan Terms",
    effective: "Effective 27 December 2026. Version uncensored-2026-12-v1.",
    breadcrumb: ["Home", "Uncensored Plan", "Terms"],
    sections: [
      { title: "Who can buy", body: "You must be 18 or older and accept these terms before you buy." },
      { title: "What the plan covers", body: "The quota works only with three uncensored models: DeepSeek V4.1 Flash Uncensored, GLM 5.3 Flash Uncensored, and Qwen4 35B A3B Uncensored. Input and output tokens count in full, and cached tokens count at 38%. The quota is valid until the plan period ends. Once it runs out, requests are paid from Token Plan, then from Orvix Credits." },
      { title: "Usage rules", rules: [
        "Do not use this plan for violence, terrorism, weapons meant to hurt people, exploitation, or self-harm.",
        "Do not create or share sexual material involving children, or intimate content of anyone without their consent.",
        "Do not create malware, steal credentials, commit fraud, expose personal data to harm someone, or attack systems without the owner's permission.",
        "AI agents must get human approval before actions with serious effects on safety, money, or privacy, and must be stopped if they become harmful.",
        "Do not bypass safeguards, rate limits, or account suspensions.",
      ] },
      { title: "Your responsibility", body: "You are responsible for how your API key is used and for anything you create or share with it. Model answers can be wrong or inappropriate, so check them before you use them." },
      { title: "Processing by model providers", body: "Your requests are sent to third-party model providers. A provider may filter or refuse some requests." },
      { title: "Violations", body: "Violations can lead to suspension of your API key or account. Unused quota is not refunded if the suspension was caused by a violation." },
      { title: "Refunds", body: "If we cannot provide the service, the unused part of your quota is refunded pro rata." },
      { title: "Acceptance record", body: "When you accept, we store your name, your email, the time, and the version of these terms." },
      { title: "Changes", body: "If the usage rules change, we ask you to accept them again." },
    ],
  },
  privacy: {
    eyebrow: "API Store · Data privacy",
    title: "Data privacy in API Store",
    description: "For companies that want to send a [[KTP]] (Indonesian identity card), an [[NPWP]] (taxpayer card), or a CV to API Store: what happens to the documents, what is stored, and where data subjects can exercise their rights.",
    breadcrumb: ["Home", "API Store", "Data privacy"],
    scopeTitle: "What does this page cover?",
    scope: (link: (label: string) => ReactNode) => <>This page only covers {link("API Store")}: document extraction (KTP OCR, NPWP OCR, CV Extractor) and the Indonesian data APIs.</>,
    notGatewayTitle: "It does not cover AI Gateway",
    notGateway: " or the AI plans: AI Plan, Token Plan, and Coding Plan. Requests to those products are not part of the zero data retention described on this page.",
    rolesTitle: "The role of Orvix and your role",
    rolesIntro: "Indonesia's Personal Data Protection Law ([[Undang-Undang Pelindungan Data Pribadi]], [[UU PDP]]) defines two main roles.",
    controllerTitle: "You are the data controller.",
    controller: " The company that sends documents decides what the data is used for and is responsible for the legal basis of processing, for example consent from the KTP holder or the job applicant.",
    processorTitle: "Orvix is the data processor.",
    processor: " Orvix processes documents at your request to read their content and return the result.",
    flowTitle: "What happens to a document",
    steps: [
      ["The document is sent", "Your system sends a KTP photo, an NPWP card photo, or a PDF CV to API Store with a project API key."],
      ["Processed in memory", "KTP and NPWP photos are processed in memory and sent to the model to be read. PDF CVs are opened on Orvix servers, then their text is sent to the model to be read. Document content is not written to Orvix storage, and the model provider does not store it either."],
      ["The result is sent back", "The extraction result is sent to your system as JSON in the same response."],
      ["Done", "Once the response is sent, Orvix does not keep the file, the photo, the text, or the extraction result. Only the usage log remains."],
    ],
    retention: "This is what we mean by zero data retention: neither Orvix nor the model provider that reads the document keeps its content after the request is complete.",
    storedTitle: "What is stored and what is not",
    stored: "Stored",
    storedCopy: "Request metadata: product, operation, status, and latency. This data appears in your project usage logs and is kept for as long as your account is active.",
    notStored: "Not stored",
    notStoredCopy: "Uploaded files, photos, document text, and extraction results such as names, [[NIK]] (national identity) numbers, NPWP numbers, addresses, or work history. Input to the Indonesian data APIs, such as an NIK sent to NIK Parser, is not stored either.",
    resend: "Because document content is not stored, Orvix cannot resend an earlier extraction result. Keep the results in your own system if you still need them.",
    rightsTitle: "Data subject rights under [[UU PDP]]",
    rightsIntro: "People whose data is in a document, such as a KTP holder or a job applicant, have rights that include the right to:",
    rights: [
      "be told who processes their data and for what purpose,",
      "access their data and get a copy of it,",
      "correct inaccurate data,",
      "ask for processing to stop or for their data to be deleted,",
      "withdraw consent they gave earlier.",
    ],
    whereTitle: "Where do they file a request?",
    where: " With the company that asked for their documents, because that company is the data controller. Orvix does not store document content, so there is no copy of their documents at Orvix to access or delete. A data controller that needs information from Orvix to answer such a request can contact us.",
    contactTitle: "Contacting Orvix",
    contact: (phone: string) => `For questions about data privacy in API Store, contact Orvix on WhatsApp at ${phone}. Data subjects should first contact the company that asked for their documents.`,
    ask: "Ask on WhatsApp",
  },
  contact: {
    title: "Contact Orvix",
    eyebrow: "Contact · Orvix Cloud Platform",
    discussTitle: "Tell us what you need",
    discuss: (office: string, location: string) => `Contact us about products, billing, or the scope of an enterprise project. Orvix is based in ${office}, serving developers and businesses in ${location}.`,
    whatsappCopy: "Tell us which product you want to use or what your project needs.",
    whatsappAction: "Start a conversation →",
    emailCopy: "Send integration questions or a summary of your needs to discuss.",
    emailAction: "Send an email →",
    startTitle: "Start from the platform or the docs",
    startCopy: "Open the platform to manage your products and balance. For API integration, see the usage guides in the documentation.",
    openPlatform: "Open the platform",
    readDocs: "Read the documentation",
    enterprise: "Enterprise needs",
    tellTitle: "What should you tell us?",
    tell: "Describe what your application does, which products you use, and the problems you have run into. For enterprise needs, include an outline of the workload and the scope you want to discuss. If the location of data processing is a project requirement, ask about it for the services you plan to use.",
    officeLocation: "Jakarta, Indonesia",
    location: "Indonesia",
  },
  about: {
    title: "About Orvix Cloud Platform",
    eyebrow: "About Orvix",
    description: "A cloud platform for developers in Indonesia. We are building one place to use app development services from a single account, with rupiah billing.",
    openPlatform: "Open the platform",
    focusTitle: "A cloud platform, starting with what is available",
    focus: "The Orvix vision is to help developers build, run, and grow applications on one cloud platform. AI services are the entry point today; every product stays under Orvix Cloud Platform.",
    liveEyebrow: "Available now",
    liveTitle: "Products you can use",
    learn: "Learn about the product →",
    enterpriseTitle: "For enterprise needs",
    enterpriseMore: "See enterprise services →",
    communityTitle: "With the developer community",
    roadmapTitle: "Coming soon",
  },
  services: {
    eyebrow: "Enterprise Solutions",
    title: "For workloads that need hands-on work",
    intro: "Beyond Orvix Cloud Platform, our team handles internal servers, hybrid architecture, staged migrations, and other infrastructure needs that do not fit a standard setup.",
    detail: "See service details",
    others: "Other services",
    packagesEyebrow: "Packages",
    packagesTitle: "Service packages you can start in stages",
    discussEyebrow: "Talk It Through",
    discussTitle: "Need a more specific mix of services?",
    discuss: "Tell us about the servers, applications, or cloud you run today. Orvix.id helps review them and lays out the technical steps that make the most sense.",
    consult: "Talk to Us Now",
    contact: "See Contact Details",
  },
  service: {
    eyebrow: "Cloud Infrastructure Service",
    consult: "Infrastructure Consultation",
    scopeTitle: "What we handle",
    fitTitle: "A good fit for",
    stackTitle: "Stack & approach",
    discussTitle: (name: string) => `Talk through your ${name} needs with Orvix.id`,
    all: "See All Services",
  },
};
