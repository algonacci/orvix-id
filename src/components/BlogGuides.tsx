import { Link } from "react-router-dom";
import { posts } from "../../scripts/seo-metadata.mjs";

export default function BlogGuides() {
  return (
    <section aria-labelledby="guides-title" className="mx-auto w-full max-w-6xl px-6 py-12">
      <h2 id="guides-title" className="text-3xl font-bold">
        <Link to="/blog" className="hover:underline">Panduan developer di Blog Orvix</Link>
      </h2>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {posts.slice(0, 6).map((post) => (
          <li key={post.slug}>
            <Link to={`/blog/${post.slug}`} className="font-semibold text-primary underline underline-offset-4">
              {post.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
