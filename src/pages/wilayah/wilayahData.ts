import type { Province } from "@/data/wilayah/types";

const loaders = import.meta.glob<{ default: Province }>("../../data/wilayah/provinces/*.json");

export function loadProvince(slug: string): Promise<Province> {
  const key = Object.keys(loaders).find((path) => path.endsWith(`/${slug}.json`));
  if (!key) return Promise.reject(new Error(`Provinsi tidak ditemukan: ${slug}`));
  return loaders[key]().then((module) => module.default);
}
