type Params = Record<string, string>;
type TagWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

const COMMERCIAL = /^\/(?:en\/)?(?:harga|pricing|kontak|contact|ai-plan|token-plan|uncensored-plan|coding|api-store|domain)(?:\/|$)/;
const WHATSAPP = /^(?:wa\.me|api\.whatsapp\.com)$/;

export function track(event: string, params: Params) {
  const page = window as TagWindow;
  (page.dataLayer ??= []).push({ event, ...params });
  page.gtag?.("event", event, params);
}

function place(link: Element) {
  const area = link.closest<HTMLElement>("[data-track-location], header, nav, footer, section");
  return area?.dataset.trackLocation || (area?.matches("section") && (area.id || area.getAttribute("aria-labelledby"))) || area?.tagName.toLowerCase() || "page";
}

export function clickEvent(link: HTMLAnchorElement, pagePath: string): [string, Params] | null {
  const base = { page_path: pagePath, cta_location: place(link) };
  if (WHATSAPP.test(link.hostname)) {
    const label = link.dataset.trackLabel || link.getAttribute("aria-label") || link.querySelector("h2, h3")?.textContent || link.textContent || "";
    return ["wa_click", { ...base, cta_label: label.replace(/\s+/g, " ").trim().slice(0, 80) }];
  }
  const own = link.hostname === window.location.hostname;
  const inMenu = Boolean(link.closest("nav, footer"));
  if (link.dataset.trackCta || link.hostname === "platform.orvix.id" || (own && !inMenu && COMMERCIAL.test(link.pathname))) {
    // The query string can carry prefilled text, so only the address is sent.
    return ["cta_click", { ...base, destination: own ? link.pathname : link.hostname + link.pathname }];
  }
  return null;
}

document.addEventListener("click", (event) => {
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
  const found = link && clickEvent(link, window.location.pathname);
  if (found) track(...found);
});
