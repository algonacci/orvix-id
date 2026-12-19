export type WilayahIndexSeo = {
  title: string;
  description: string;
  keyword: string;
  image: string;
};

export type WilayahSource = {
  repo: string;
  url: string;
  commit: string;
  license: string;
  files: string[];
};

export type WilayahMeta = {
  snapshotDate: string;
  reference: string;
  sources: { wilayah: WilayahSource; kodepos: WilayahSource };
  counts?: { provinces: number; regencies: number; districts: number };
};

export type ProvinceSummary = {
  code: string;
  name: string;
  slug: string;
  capital: string;
  regencyCount: number;
  kabupatenCount: number;
  kotaCount: number;
  districtCount: number;
};

export type WilayahIndexData = { provinces: ProvinceSummary[] };

export type District = {
  code: string;
  name: string;
  postalCodes: string[];
};

export type Regency = {
  code: string;
  name: string;
  slug: string;
  type: "kabupaten" | "kota";
  capital: string;
  districts: District[];
};

export type Province = {
  code: string;
  name: string;
  slug: string;
  capital: string;
  regencies: Regency[];
};
