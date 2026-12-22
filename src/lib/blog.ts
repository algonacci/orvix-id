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
