export const coverSrc = (url: string, width: number) =>
  `${url}&w=${width}&q=75&auto=format&fit=crop&ar=16:9`;

export const coverSrcSet = (url: string, widths: number[]) =>
  widths.map((width) => `${coverSrc(url, width)} ${width}w`).join(", ");

const articleDate = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export const formatDate = (date: string) => articleDate.format(new Date(`${date}T00:00:00Z`));

export type BlogPost = {
  slug: string; title: string; description: string; keyword: string; date: string; updated: string; readingMinutes: number; html: string;
  cover: { url: string; alt: string; author: string; authorUrl: string; sourceUrl: string } | null;
};
export type BlogSummary = Omit<BlogPost, "html">;

const plainText = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, "'").replace(/"/g, "'").trim();

export function keyboardScrollable(html: string) {
  return html
    .replace(/<table>([\s\S]*?<\/tr>)/g, (_, head: string) => {
      const columns = [...head.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((cell) => plainText(cell[1])).filter(Boolean);
      return `<table tabindex="0" aria-label="Tabel: ${columns.join(", ")}">${head}`;
    })
    .replace(/<pre>(<code(?: class="language-([\w-]+)")?)/g, (_, code: string, lang?: string) =>
      `<pre${lang && lang !== "text" ? ` data-language="${lang}"` : ""} tabindex="0" role="region" aria-label="Contoh kode${lang ? ` ${lang}` : ""}">${code}`);
}
