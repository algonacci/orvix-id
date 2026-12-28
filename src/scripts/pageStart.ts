const region = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH".split(" ");

export function startMeasurement(page: Window) {
  if (!["orvix.id", "www.orvix.id"].includes(page.location.hostname)) return;
  if (/^\/cek-nik(?:\/|$)/.test(page.location.pathname)) return;
  const layer = ((page as Window & { dataLayer?: unknown[] }).dataLayer ??= []);
  const ads = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
  function command(..._values: unknown[]) {
    // eslint-disable-next-line prefer-rest-params -- Google requires the original arguments object.
    layer.push(arguments);
  }
  command("consent", "default", { ...ads, analytics_storage: "granted" });
  command("consent", "default", { ...ads, analytics_storage: "denied", region });
  layer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const script = page.document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtm.js?id=GTM-5J9H2DRB";
  page.document.head.append(script);
}
