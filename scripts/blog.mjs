// Builds the blog from Markdown at build time: src/content/blog/*.md →
// src/data/blog.generated.mjs (committed, deterministic). Articles are plain
// static content, never fetched from an API, so they survive any backend outage
// and go through the same prerender + verify-static checks as every other page.
//
// Front matter (between --- lines): title, description, date (YYYY-MM-DD),
// keyword, optional updated. The file name is the slug. Optional cover_query:
// scripts/blog-cover.mjs turns it into an Unsplash cover photo with credit.
//
// Usage: node scripts/blog.mjs   (also runs in prebuild and the Vercel build)

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = join(ROOT, "src/content/blog");
const OUTPUT = join(ROOT, "src/data/blog.generated.mjs");

const escapeHtml = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function inline(text) {
  const code = [];
  let out = escapeHtml(text).replace(/`([^`]+)`/g, (_, c) => `\u0000${code.push(c) - 1}\u0000`);
  out = out
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
      const external = /^https?:\/\//.test(href) && !href.startsWith("https://orvix.id");
      return `<a href="${href}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${label}</a>`;
    })
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
  return out.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${code[Number(i)]}</code>`);
}

const slugify = (text) => text.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function markdownToHtml(markdown) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const html = [];
  let paragraph = [];
  let list = null;
  const flushParagraph = () => { if (paragraph.length) html.push(`<p>${inline(paragraph.join(" "))}</p>`); paragraph = []; };
  const flushList = () => { if (list) html.push(`<${list.tag}>${list.items.map((item) => `<li>${inline(item)}</li>`).join("")}</${list.tag}>`); list = null; };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("```")) {
      flushParagraph(); flushList();
      const lang = line.slice(3).trim();
      const body = [];
      while (++i < lines.length && !lines[i].startsWith("```")) body.push(lines[i]);
      html.push(`<pre><code${lang ? ` class="language-${lang}"` : ""}>${escapeHtml(body.join("\n"))}</code></pre>`);
      continue;
    }
    const heading = line.match(/^(#{2,4})\s+(.*)$/);
    if (heading) {
      flushParagraph(); flushList();
      const level = heading[1].length;
      html.push(`<h${level} id="${slugify(heading[2])}">${inline(heading[2])}</h${level}>`);
      continue;
    }
    const item = line.match(/^\s*(?:([-*])|(\d+)\.)\s+(.*)$/);
    if (item) {
      flushParagraph();
      const tag = item[1] ? "ul" : "ol";
      if (list && list.tag !== tag) flushList();
      list ??= { tag, items: [] };
      list.items.push(item[3]);
      continue;
    }
    if (line.startsWith(">")) { flushParagraph(); flushList(); html.push(`<blockquote><p>${inline(line.replace(/^>\s?/, ""))}</p></blockquote>`); continue; }
    if (!line.trim()) { flushParagraph(); flushList(); continue; }
    if (list) { list.items[list.items.length - 1] += ` ${line.trim()}`; continue; }
    paragraph.push(line.trim());
  }
  flushParagraph(); flushList();
  return html.join("\n");
}

function parse(file) {
  const raw = readFileSync(join(SOURCE, file), "utf8");
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`${file}: missing front matter`);
  const data = Object.fromEntries(match[1].split("\n").filter(Boolean).map((line) => {
    const at = line.indexOf(":");
    return [line.slice(0, at).trim(), line.slice(at + 1).trim().replace(/^"(.*)"$/, "$1")];
  }));
  for (const key of ["title", "description", "date", "keyword"]) if (!data[key]) throw new Error(`${file}: front matter needs ${key}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) throw new Error(`${file}: date must be YYYY-MM-DD`);
  if (/^#\s/m.test(match[2])) throw new Error(`${file}: the page title is the only H1; start sections at ##`);
  const words = match[2].split(/\s+/).filter(Boolean).length;
  return {
    slug: file.replace(/\.md$/, ""),
    title: data.title,
    description: data.description,
    keyword: data.keyword,
    date: data.date,
    updated: data.updated || data.date,
    readingMinutes: Math.max(1, Math.round(words / 200)),
    cover: data.cover ? { url: data.cover, alt: data.cover_alt || data.title, author: data.cover_author, authorUrl: data.cover_author_url, sourceUrl: data.cover_source_url } : null,
    html: markdownToHtml(match[2].trim()),
  };
}

export function buildBlog() {
  const posts = readdirSync(SOURCE).filter((file) => file.endsWith(".md")).sort().map(parse)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
  writeFileSync(OUTPUT, `// Generated by scripts/blog.mjs from src/content/blog/*.md. Do not edit.\nexport const posts = ${JSON.stringify(posts, null, 2)};\n`);
  return posts;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) console.log(`blog — ${buildBlog().length} posts`);
