import { Link } from "react-router-dom";
import { posts } from "../../scripts/seo-metadata.mjs";
import SEOHead from "@/components/SEOHead";
import { coverSrc, coverSrcSet, formatDate } from "@/lib/blog";

const Blog = () => (
  <div className="pt-16">
    <SEOHead />
    <header className="infra-shell bg-background py-7 sm:py-12">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Blog Orvix</p>
        <h1 className="mt-3 max-w-4xl text-balance text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          Panduan AI API dan cloud untuk developer Indonesia
        </h1>
        <p className="mt-4 max-w-3xl text-pretty text-base leading-relaxed text-text-secondary sm:text-lg">
          Pilih model AI, integrasikan API, dan hitung biaya aplikasi dalam rupiah.
        </p>
      </div>
    </header>
    <section aria-label="Daftar artikel" className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10 pb-16 pt-5 sm:pt-8">
      <ul className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {posts.map((post, index) => (
          <li key={post.slug} className="min-w-0">
            <Link
              to={`/blog/${post.slug}`}
              aria-labelledby={`title-${post.slug}`}
              className="group block h-full overflow-hidden rounded-2xl border border-white/10 bg-card p-4 text-foreground sm:flex sm:flex-col sm:p-0 transition-colors hover:border-primary/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              {post.cover && (
                <img
                  src={coverSrc(post.cover.url, 800)}
                  srcSet={coverSrcSet(post.cover.url, [240, 480, 800, 1200])}
                  sizes="(min-width: 1280px) 384px, (min-width: 1024px) calc((100vw - 128px) / 3), (min-width: 640px) calc(50vw - 36px), 80px"
                  width={800}
                  height={450}
                  alt={post.cover.alt}
                  loading={index === 0 ? "eager" : "lazy"}
                  decoding="async"
                  className="float-right mb-2 ml-3 size-20 rounded-lg object-cover sm:m-0 sm:aspect-video sm:h-auto sm:w-full sm:rounded-none"
                />
              )}
              <div className="sm:flex sm:flex-1 sm:flex-col sm:p-5 xl:p-6">
                <p className="text-xs font-medium text-text-muted">
                  <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.readingMinutes} menit baca
                </p>
                <h2 id={`title-${post.slug}`} className="mt-2 text-balance text-lg font-bold leading-snug tracking-tight group-hover:text-primary group-focus-visible:text-primary sm:mt-3 sm:text-xl">
                  {post.title}
                </h2>
                <p className="clear-both pt-2 text-sm leading-relaxed text-text-secondary">{post.description}</p>
                <span className="mt-auto flex items-center gap-2 pt-3 text-sm font-semibold text-primary sm:pt-5">
                  Baca artikel <span aria-hidden="true">→</span>
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  </div>
);

export default Blog;
