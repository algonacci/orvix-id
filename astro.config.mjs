import { copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { requireCheckoutEnv } from "./scripts/checkout-env.mjs";

// /404 kept its own HTML file before the port; the host serves 404.html for unknown URLs.
const notFoundCopy = {
  name: "orvix-404-copy",
  hooks: {
    "astro:build:done": ({ dir }) => {
      const dist = fileURLToPath(dir);
      mkdirSync(join(dist, "404"), { recursive: true });
      copyFileSync(join(dist, "404.html"), join(dist, "404", "index.html"));
    },
  },
};

export default defineConfig({
  site: "https://orvix.id",
  output: "static",
  build: { format: "directory" },
  devToolbar: { enabled: false },
  server: { host: true, port: 8080 },
  // React 18 streams in 2 KB blocks and pads a block with NUL bytes when a multi-byte character does not fit.
  integrations: [react({ experimentalDisableStreaming: true }), notFoundCopy],
  // .env.cloudflare sets VITE_GATEWAY_URL and VITE_META_PIXEL_ID; Astro only exposes PUBLIC_* by default.
  vite: { envPrefix: ["PUBLIC_", "VITE_"], plugins: [tailwindcss(), requireCheckoutEnv] },
});
