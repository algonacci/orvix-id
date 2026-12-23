import { describe, expect, it } from "vitest";
import { loadPosts, markdownToHtml } from "../../scripts/blog.mjs";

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
