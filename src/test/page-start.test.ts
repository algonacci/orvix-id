import { describe, expect, it } from "vitest";
import { startMeasurement } from "@/scripts/pageStart";

function load(url: string) {
  const doc = document.implementation.createHTMLDocument();
  const page = { document: doc, location: new URL(url), dataLayer: [] as unknown[] };
  startMeasurement(page as unknown as Window);
  return { layer: page.dataLayer, scripts: doc.scripts };
}

describe("website measurement", () => {
  it.each(["https://orvix.id/cek-nik", "https://www.orvix.id/cek-nik/?ref=home", "http://localhost:4321/", "https://preview.orvix.id/"])(
    "never loads measurement on %s",
    (url) => {
      const { layer, scripts } = load(url);
      expect(scripts.length).toBe(0);
      expect(layer).toHaveLength(0);
    },
  );

  it("queues both consent defaults as arguments before the container starts", () => {
    const { layer, scripts } = load("https://orvix.id/harga");
    expect(scripts.length).toBe(1);
    expect(scripts[0].src).toBe("https://www.googletagmanager.com/gtm.js?id=GTM-5J9H2DRB");
    for (const entry of layer.slice(0, 2)) {
      expect(Object.prototype.toString.call(entry)).toBe("[object Arguments]");
      expect(Array.from(entry as IArguments)).toMatchObject(["consent", "default", {
        ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
      }]);
    }
    expect((layer[0] as IArguments)[2]).toMatchObject({ analytics_storage: "granted" });
    expect((layer[1] as IArguments)[2]).toMatchObject({ analytics_storage: "denied", region: expect.arrayContaining(["DE", "NO", "GB", "CH"]) });
    expect(layer[2]).toMatchObject({ event: "gtm.js" });
  });
});
