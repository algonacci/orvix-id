import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { posts } from "./src/data/blog.generated.mjs";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    react(),
    {
      // The listing, related links and route metadata only need summaries.
      // Let BlogPost load the HTML separately via its regular dynamic import.
      name: "blog-index",
      load(id) {
        if (!id.endsWith("/blog.generated.mjs?summary")) return;
        const summaries = posts.map(({ html: _body, ...post }) => post);
        return `export const posts = ${JSON.stringify(summaries)};`;
      },
    },
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/\/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return "react";
          if (/\/node_modules\/(zod|qrcode.react)\//.test(id)) return "checkout";
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query", "@tanstack/query-core"],
  },
}));
