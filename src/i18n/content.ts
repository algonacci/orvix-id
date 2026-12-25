import { isValidElement } from "react";
import { en } from "./en";
import { id, type Content } from "./id";
import { useLocale, type Locale } from "./locale";

// The English menu leaves out Blog, which exists in Indonesian only.
const differentLength = new Set(["content.nav.items"]);

/** Throws at build time when the English copy misses a key, an item, or a text that the Indonesian copy has. */
export function assertSameShape(source: unknown, target: unknown, path = "content") {
  if (typeof source === "function" || isValidElement(source)) {
    if (typeof target !== typeof source) throw new Error(`${path}: English copy is missing`);
    return;
  }
  if (Array.isArray(source)) {
    if (differentLength.has(path) && Array.isArray(target)) return;
    if (!Array.isArray(target) || target.length !== source.length) throw new Error(`${path}: English copy has ${Array.isArray(target) ? target.length : "no"} items, Indonesian has ${source.length}`);
    source.forEach((item, index) => assertSameShape(item, target[index], `${path}[${index}]`));
    return;
  }
  if (source && typeof source === "object") {
    if (!target || typeof target !== "object") throw new Error(`${path}: English copy is missing`);
    for (const key of Object.keys(source)) assertSameShape(source[key], target[key], `${path}.${key}`);
    return;
  }
  if (typeof source === "string" && source.trim() && !(typeof target === "string" && target.trim())) throw new Error(`${path}: English text is empty`);
}

assertSameShape(id, en);

export const content: Record<Locale, Content> = { id, en };
export const useContent = () => content[useLocale()];
export type { Content };
