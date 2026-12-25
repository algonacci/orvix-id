import { posts } from "../../scripts/seo-base.mjs";
import { useContent } from "@/i18n/content";
import { LocalLink } from "@/i18n/locale";

const coreGuides = new Set([
  "apa-itu-ai-gateway",
  "token-ai-murah",
  "opencode-api-orvix",
]);
const guides = [
  ...posts.filter((post) => coreGuides.has(post.slug)),
  ...posts.filter((post) => !coreGuides.has(post.slug)).slice(0, 6),
];

export default function BlogGuides() {
  const { home } = useContent();
  return (
    <section aria-labelledby="guides-title" className="mx-auto w-full max-w-6xl px-6 py-12">
      <h2 id="guides-title" className="text-3xl font-bold">
        <LocalLink to="/blog" className="hover:underline">{home.guidesTitle}</LocalLink>
      </h2>
      <ul lang={home.guidesLang} className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {guides.map((post) => (
          <li key={post.slug}>
            <LocalLink to={`/blog/${post.slug}`} className="font-semibold text-primary underline underline-offset-4">
              {post.title}
            </LocalLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
