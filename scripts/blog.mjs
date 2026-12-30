import { highlightCode } from "./highlight.mjs";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// Astro bundles this module, so a path from import.meta.url would point into the build output.
const SOURCE = join(process.cwd(), "src/content/blog");

const escapeHtml = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function inline(text) {
  const code = [];
  let out = escapeHtml(text).replace(/`([^`]+)`/g, (_, c) => `\u0000${code.push(c) - 1}\u0000`);
  out = out
    .replace(/\[([^\]]+)\]\(([^)\s]+)( &quot;nofollow&quot;)?\)/g, (_, label, href, nofollow) => {
      const external = /^https?:\/\//.test(href) && !href.startsWith("https://orvix.id");
      return `<a href="${href}"${external ? ` target="_blank" rel="noopener noreferrer${nofollow ? " nofollow" : ""}"` : ""}>${label}</a>`;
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
      const lang = line.slice(3).trim().match(/^[\w-]+$/)?.[0];
      const body = [];
      while (++i < lines.length && !lines[i].startsWith("```")) body.push(lines[i]);
      html.push(`<pre><code${lang ? ` class="language-${lang}"` : ""}>${highlightCode(body.join("\n"), lang)}</code></pre>`);
      continue;
    }
    if (line.startsWith("|") && /^\|(\s*:?-+:?\s*\|)+\s*$/.test(lines[i + 1] ?? "")) {
      flushParagraph(); flushList();
      const cells = (row) => row.trim().replace(/^\||\|$/g, "").split("|").map((cell) => inline(cell.trim()));
      const head = cells(line).map((cell) => `<th scope="col">${cell}</th>`).join("");
      const rows = [];
      for (i++; lines[i + 1]?.startsWith("|"); i++) rows.push(`<tr>${cells(lines[i + 1]).map((cell) => `<td>${cell}</td>`).join("")}</tr>`);
      html.push(`<table><thead><tr>${head}</tr></thead><tbody>${rows.join("")}</tbody></table>`);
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

function parse(file, source) {
  const raw = readFileSync(join(source, file), "utf8").replace(/\r\n/g, "\n");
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

export const comparePosts = (a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug);

export function loadPosts(source = SOURCE) {
  return readdirSync(source).filter((file) => file.endsWith(".md")).sort().map((file) => parse(file, source)).sort(comparePosts);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) console.log(`blog — ${loadPosts().length} posts`);
