import { getAllPages, SITE } from "../../scripts/routes.mjs";

const today = new Date().toISOString().split("T")[0];

const entry = ({ path, changefreq, priority, lastmod = today }: { path: string; changefreq: string; priority: string; lastmod?: string }) => [
  "  <url>",
  `    <loc>${SITE}${path}</loc>`,
  `    <lastmod>${lastmod}</lastmod>`,
  `    <changefreq>${changefreq}</changefreq>`,
  `    <priority>${priority}</priority>`,
  "  </url>",
].join("\n");

export function GET() {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${getAllPages().map(entry).join("\n")}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
