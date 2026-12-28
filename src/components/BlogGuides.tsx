import { posts } from "../../scripts/seo-base.mjs";
import { useLocale } from "@/i18n/locale";

const coreGuides = new Set([
  "apa-itu-ai-gateway",
  "token-ai-murah",
  "opencode-api-orvix",
  "alternatif-openrouter",
]);
const guides = [
  ...posts.filter((post) => coreGuides.has(post.slug)),
  ...posts.filter((post) => !coreGuides.has(post.slug)).slice(0, 6),
];

// The articles exist in Indonesian only, so English pages link to the blog from the footer instead.
export default function BlogGuides() {
  if (useLocale() === "en") return null;
  return (
    <section aria-labelledby="guides-title" className="mx-auto w-full max-w-6xl px-6 py-12">
      <h2 id="guides-title" className="text-3xl font-bold">
        <a href="/blog" className="hover:underline">Panduan developer di Blog Orvix</a>
      </h2>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {guides.map((post) => (
          <li key={post.slug}>
            <a href={`/blog/${post.slug}`} className="font-semibold text-primary underline underline-offset-4">
              {post.title}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
