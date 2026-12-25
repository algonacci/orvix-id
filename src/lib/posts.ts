import { getCollection } from "astro:content";
import { comparePosts } from "../../scripts/blog.mjs";
import { keyboardScrollable, type BlogPost } from "@/lib/blog";

export async function getPosts(): Promise<BlogPost[]> {
  const entries = await getCollection("blog");
  return entries.map((entry) => ({ ...entry.data, cover: entry.data.cover ?? null, html: keyboardScrollable(entry.rendered?.html ?? "") })).sort(comparePosts);
}

export const summary = ({ html: _body, ...post }: BlogPost) => post;
