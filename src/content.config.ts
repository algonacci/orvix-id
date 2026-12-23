import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { loadPosts } from "../scripts/blog.mjs";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

// scripts/blog.mjs is the only Markdown parser, so article HTML stays identical for pages, metadata and sitemap.
const blog = defineCollection({
  loader: {
    name: "orvix-blog",
    load: async ({ store, parseData, watcher }) => {
      const sync = async () => {
        store.clear();
        for (const { html, ...post } of loadPosts()) {
          store.set({ id: post.slug, data: await parseData({ id: post.slug, data: post }), rendered: { html } });
        }
      };
      const onFile = (file: string) => { if (file.replaceAll("\\", "/").includes("/src/content/blog/")) void sync(); };
      for (const event of ["add", "change", "unlink"] as const) watcher?.on(event, onFile);
      await sync();
    },
  },
  schema: z.object({
    slug: z.string(),
    title: z.string(),
    description: z.string(),
    keyword: z.string(),
    date,
    updated: date,
    readingMinutes: z.number().int().positive(),
    cover: z.object({ url: z.string(), alt: z.string(), author: z.string(), authorUrl: z.string(), sourceUrl: z.string() }).nullable(),
  }),
});

export const collections = { blog };
