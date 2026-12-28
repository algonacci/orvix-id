import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { JSDOM } from "jsdom";
import { loadBanks, loadKbli, validateBanks } from "../../scripts/directory-data.mjs";
import { bankPaths, directoryPaths, ROOT } from "../../scripts/routes.mjs";
import { htmlFile } from "../../scripts/verify-static.mjs";
import { kbliTopics } from "@/data/kbli/seo.mjs";
import { searchCodes } from "@/lib/directorySearch";

const banks = loadBanks();
const kbli = loadKbli();
const page = (path: string) => new JSDOM(readFileSync(htmlFile(path), "utf8"));

describe("bank and KBLI snapshots", () => {
  it("keeps the published codes of the five featured banks", () => {
    const codes = Object.fromEntries(banks.banks.map(({ bic, code }: { bic: string; code: string }) => [bic, code]));
    expect(codes).toMatchObject({ BRINIDJA: "002", BMRIIDJA: "008", BNINIDJA: "009", CENAIDJA: "014", BSMDIDJA: "451" });
  });

  it("rejects codes stored as numbers and duplicate codes", () => {
    const [first, ...rest] = banks.banks;
    expect(() => validateBanks({ ...banks, banks: [{ ...first, code: Number(first.code) }, ...rest] })).toThrow(/teks 3 digit/);
    expect(() => validateBanks({ ...banks, banks: [first, ...banks.banks] })).toThrow(/ganda/);
  });

  it("finds KBLI codes by words in any order and by leading digits", () => {
    expect(searchCodes(kbli.codes, "apotek farmasi").items.map(([code]) => code)).toEqual(["47721", "47722"]);
    expect(searchCodes(kbli.codes, "0111").items.every(([code]) => code.startsWith("0111"))).toBe(true);
    expect(searchCodes(kbli.codes, "zzzz", kbliTopics).total).toBe(0);
    expect(searchCodes(kbli.codes, "restoran", kbliTopics).items[0][0]).toBe("56101");
  });
});

describe("prerendered directory pages", () => {
  it("lists every bank and answers the code on each bank page", () => {
    const index = page("/kode-bank");
    expect(index.window.document.querySelectorAll("[data-bank]")).toHaveLength(banks.banks.length);
    index.window.close();
    expect(bankPaths).toHaveLength(5);
    for (const path of bankPaths) {
      const dom = page(path);
      const doc = dom.window.document;
      const code = doc.querySelector("h1")?.textContent?.match(/\d{3}$/)?.[0];
      expect(banks.banks.some((bank: { code: string }) => bank.code === code), path).toBe(true);
      expect(doc.title, path).toContain(code);
      expect(doc.querySelector('a[href="/api-store"]'), path).toBeTruthy();
      dom.window.close();
    }
  });

  it("shows official KBLI titles without shipping the full list in the HTML", () => {
    const dom = page("/kbli");
    const rows = [...dom.window.document.querySelectorAll("[data-kbli-code]")] as HTMLElement[];
    expect(rows.length).toBeGreaterThan(40);
    for (const row of rows) expect(row.textContent).toContain(kbli.titles.get(row.dataset.kbliCode!));
    dom.window.close();
  });

  it("keeps directory scripts free of requests and browser storage", () => {
    for (const path of directoryPaths) {
      const html = readFileSync(htmlFile(path), "utf8");
      const built = [...html.matchAll(/<script type="module" src="([^"]+)"/g)].map((match) => readFileSync(join(ROOT, "dist", match[1]), "utf8"));
      const own = ["kode-bank", "kbli", "tracking"].map((name) => readFileSync(join(ROOT, `src/scripts/${name}.ts`), "utf8"));
      expect([...built, ...own].join("\n"), path).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage/);
    }
  });
});
