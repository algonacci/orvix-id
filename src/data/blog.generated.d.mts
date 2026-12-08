export type BlogPost = { slug: string; title: string; description: string; keyword: string; date: string; updated: string; readingMinutes: number; html: string;
  cover: { url: string; alt: string; author: string; authorUrl: string; sourceUrl: string } | null };
export declare const posts: BlogPost[];
