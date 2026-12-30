import { describe, expect, it } from "vitest";
import { loadPosts, markdownToHtml } from "../../scripts/blog.mjs";
import { keyboardScrollable } from "@/lib/blog";

describe("article tables", () => {
  it("keeps the text around a table and formats its cells", () => {
    const html = markdownToHtml("Sebelum\n| Data | Alamat |\n| --- | :-: |\n| A & B | `x/{id}` |\nSesudah");
    expect(html).toBe('<p>Sebelum</p>\n<table><thead><tr><th scope="col">Data</th><th scope="col">Alamat</th></tr></thead><tbody><tr><td>A &amp; B</td><td><code>x/{id}</code></td></tr></tbody></table>\n<p>Sesudah</p>');
  });

  it("never publishes a table as raw pipes or with uneven rows", () => {
    for (const { slug, html } of loadPosts() as { slug: string; html: string }[]) {
      expect(html, slug).not.toMatch(/<p>\s*\|/);
      for (const [table] of html.matchAll(/<table>.*?<\/table>/g)) {
        const widths = table.match(/<tr>.*?<\/tr>/g)!.map((row) => row.match(/<t[hd]/g)!.length);
        expect(new Set(widths).size, `${slug}: ${table.slice(0, 80)}`).toBe(1);
      }
    }
  });
});

describe("article links", () => {
  it("marks only the links that ask for it as nofollow", () => {
    expect(markdownToHtml('[A](https://a.test/x "nofollow") [B](https://b.test/y)')).toBe('<p><a href="https://a.test/x" target="_blank" rel="noopener noreferrer nofollow">A</a> <a href="https://b.test/y" target="_blank" rel="noopener noreferrer">B</a></p>');
  });
});

describe("article scroll areas", () => {
  it("lets keyboard users reach every table and code block with a name", () => {
    let count = 0;
    for (const { slug, html } of loadPosts() as { slug: string; html: string }[]) {
      for (const [tag] of keyboardScrollable(html).matchAll(/<(?:pre|table)\b[^>]*>/g)) {
        count++;
        expect(tag, slug).toMatch(/tabindex="0"/);
        expect(tag, slug).toMatch(/aria-label="[^"]+"/);
      }
    }
    expect(count).toBeGreaterThan(0);
  });
});
