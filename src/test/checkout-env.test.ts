import { describe, expect, it } from "vitest";
import { requireCheckoutEnv } from "../../scripts/checkout-env.mjs";

const env = { VITE_GATEWAY_URL: "https://gateway.orvix.id", VITE_META_PIXEL_ID: "123" };
const build = (mode: string, override = {}) => () => requireCheckoutEnv.configResolved({ command: "build", mode, env: { ...env, ...override } });

describe("production checkout env guard", () => {
  it("blocks a Cloudflare build that would ship a dead checkout or Pixel", () => {
    expect(build("cloudflare")).not.toThrow();
    expect(build("cloudflare", { VITE_GATEWAY_URL: "" })).toThrow(/VITE_GATEWAY_URL/);
    expect(build("cloudflare", { VITE_GATEWAY_URL: "http://localhost:50008" })).toThrow(/VITE_GATEWAY_URL/);
    expect(build("cloudflare", { VITE_GATEWAY_URL: "https://gateway.example" })).toThrow(/CSP .*gateway\.example/);
    expect(build("cloudflare", { VITE_META_PIXEL_ID: undefined })).toThrow(/VITE_META_PIXEL_ID/);
  });

  it("leaves local and preview builds without env usable", () => {
    expect(build("production", { VITE_GATEWAY_URL: "", VITE_META_PIXEL_ID: "" })).not.toThrow();
  });
});
