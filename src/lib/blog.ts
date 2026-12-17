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
