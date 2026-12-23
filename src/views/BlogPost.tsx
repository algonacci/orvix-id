import { coverSrc, coverSrcSet, formatDate, type BlogPost as Post, type BlogSummary } from "@/lib/blog";

const BlogPost = ({ post, others }: { post: Post; others: BlogSummary[] }) => {
  return (
    <div className="pt-24">
      <article className="mx-auto max-w-3xl px-6 py-12 sm:py-16">
        <nav aria-label="Breadcrumb" className="text-sm text-text-muted"><a href="/" className="hover:text-foreground">Beranda</a> / <a href="/blog" className="hover:text-foreground">Blog</a></nav>
        <h1 className="mt-6 text-3xl font-extrabold leading-tight text-foreground sm:text-5xl sm:leading-none">{post.title}</h1>
        <p className="mt-4 text-sm text-text-muted">Tim Orvix · <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.readingMinutes} menit baca</p>
        {post.cover && (
          <figure className="mt-8">
            <img src={coverSrc(post.cover.url, 1200)} srcSet={coverSrcSet(post.cover.url, [720, 1200, 1800])} sizes="(min-width: 768px) 720px, 100vw" width={1200} height={675} alt={post.cover.alt} fetchPriority="high" className="aspect-video w-full rounded-2xl border border-white/10 object-cover" />
            <figcaption className="mt-2 text-xs text-text-muted">Foto oleh <a href={post.cover.authorUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{post.cover.author}</a> di <a href={post.cover.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Unsplash</a></figcaption>
          </figure>
        )}
        <div className="article-body mt-10" dangerouslySetInnerHTML={{ __html: post.html }} />
      </article>
      {others.length > 0 && (
        <aside aria-label="Artikel lain" className="mx-auto max-w-3xl border-t border-white/10 px-6 py-10">
          <h2 className="text-xl font-bold">Artikel lain</h2>
          <ul className="mt-4 space-y-3">{others.map((item) => <li key={item.slug}><a href={`/blog/${item.slug}`} className="font-semibold text-primary hover:text-cyan-300">{item.title}</a></li>)}</ul>
        </aside>
      )}
    </div>
  );
};

export default BlogPost;
