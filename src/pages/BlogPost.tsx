import { Link, useParams } from "react-router-dom";
import { posts } from "@/data/blog.generated.mjs";
import SEOHead from "@/components/SEOHead";
import NotFound from "./NotFound";
import { coverSrc, formatDate } from "./Blog";

const BlogPost = () => {
  const { slug } = useParams();
  const post = posts.find((item) => item.slug === slug);
  if (!post) return <NotFound />;
  const others = posts.filter((item) => item.slug !== post.slug).slice(0, 3);
  return (
    <div className="pt-24">
      <SEOHead />
      <article className="mx-auto max-w-3xl px-6 py-12 sm:py-16">
        <nav aria-label="Breadcrumb" className="text-sm text-text-muted"><Link to="/" className="hover:text-foreground">Beranda</Link> / <Link to="/blog" className="hover:text-foreground">Blog</Link></nav>
        <h1 className="mt-6 text-3xl font-extrabold leading-tight text-foreground sm:text-5xl">{post.title}</h1>
        <p className="mt-4 text-sm text-text-muted">Tim Orvix · <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.readingMinutes} menit baca</p>
        {post.cover && (
          <figure className="mt-8">
            <img src={coverSrc(post.cover.url, 1200)} srcSet={`${coverSrc(post.cover.url, 720)} 720w, ${coverSrc(post.cover.url, 1200)} 1200w, ${coverSrc(post.cover.url, 1800)} 1800w`} sizes="(min-width: 768px) 720px, 100vw" width={1200} height={675} alt={post.cover.alt} fetchPriority="high" className="aspect-video w-full rounded-2xl border border-white/10 object-cover" />
            <figcaption className="mt-2 text-xs text-text-muted">Foto oleh <a href={post.cover.authorUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{post.cover.author}</a> di <a href={post.cover.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Unsplash</a></figcaption>
          </figure>
        )}
        <div className="article-body mt-10" dangerouslySetInnerHTML={{ __html: post.html }} />
      </article>
      {others.length > 0 && (
        <aside aria-label="Artikel lain" className="mx-auto max-w-3xl border-t border-white/10 px-6 py-10">
          <h2 className="text-xl font-bold">Artikel lain</h2>
          <ul className="mt-4 space-y-3">{others.map((item) => <li key={item.slug}><Link to={`/blog/${item.slug}`} className="font-semibold text-primary hover:text-cyan-300">{item.title}</Link></li>)}</ul>
        </aside>
      )}
    </div>
  );
};

export default BlogPost;
