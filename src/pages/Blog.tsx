import { Link } from "react-router-dom";
import { posts } from "../../scripts/seo-metadata.mjs";
import SEOHead from "@/components/SEOHead";

export const coverSrc = (url: string, width: number) => `${url}&w=${width}&q=75&auto=format&fit=crop&ar=16:9`;

export const formatDate = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const Blog = () => (
  <div className="pt-24">
    <SEOHead />
    <header className="infra-shell bg-background py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-6">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Blog Orvix</p>
        <h1 className="mt-4 text-4xl font-extrabold leading-tight text-foreground sm:text-5xl">Panduan AI API dan cloud untuk developer Indonesia</h1>
        <p className="mt-6 text-lg leading-relaxed text-text-secondary">Artikel seputar AI gateway, API kompatibel OpenAI, infrastruktur cloud, dan cara membangun aplikasi dengan billing rupiah.</p>
      </div>
    </header>
    <section aria-label="Daftar artikel" className="mx-auto max-w-4xl px-6 py-12">
      <ul className="space-y-6">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link to={`/blog/${post.slug}`} className="block rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors hover:border-cyan-400">
              {post.cover && <img src={coverSrc(post.cover.url, 800)} width={800} height={450} alt={post.cover.alt} loading="lazy" decoding="async" className="mb-5 aspect-video w-full rounded-xl object-cover" />}
              <p className="text-xs text-text-muted"><time dateTime={post.date}>{formatDate(post.date)}</time> · {post.readingMinutes} menit baca</p>
              <h2 className="mt-3 text-2xl font-bold text-foreground">{post.title}</h2>
              <p className="mt-3 leading-relaxed text-text-secondary">{post.description}</p>
              <span className="mt-4 inline-block text-sm font-semibold text-primary">Baca artikel →</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  </div>
);

export default Blog;
