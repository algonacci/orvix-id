import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { JSDOM } from "jsdom";
import { loadHolidaySnapshot } from "../../scripts/holidays-data.mjs";
import { htmlFile } from "../../scripts/verify-static.mjs";
import { holidayYearPaths, ROOT } from "../../scripts/routes.mjs";
import { longWeekends, type HolidayYear } from "@/lib/holidays";

const snapshot = loadHolidaySnapshot();

describe("holiday snapshots", () => {
  it("validates 2026 and 2027 against the schema and SKB weekdays", () => {
    expect(snapshot.meta.years).toEqual([2026, 2027]);
    expect(snapshot.years[2026].source.numbers).toEqual({
      menteriAgama: "1497 Tahun 2025",
      menteriKetenagakerjaan: "2 Tahun 2025",
      menteriPanrb: "5 Tahun 2025",
    });
    expect(snapshot.years[2027].source.numbers).toEqual({
      menteriAgama: "1205 Tahun 2026",
      menteriKetenagakerjaan: "3 Tahun 2026",
      menteriPanrb: "2 Tahun 2026",
    });
    expect(snapshot.years[2027].days.some((day) => day.date === "2027-12-26" && day.name.includes("Isra Mikraj"))).toBe(true);
  });

  it("computes long weekends from SKB dates plus Saturday and Sunday", () => {
    const ranges = longWeekends(2027, (snapshot.years[2027] as HolidayYear).days);
    expect(ranges.some((range) => range.start === "2027-01-01" && range.end === "2027-01-03")).toBe(true);
    expect(ranges.some((range) => range.start === "2027-03-06" && range.end === "2027-03-15")).toBe(true);
  });
});

describe("prerendered holiday and NIK pages", () => {
  it("renders the holiday index and year tables from the snapshot", () => {
    const index = new JSDOM(readFileSync(htmlFile("/libur-nasional"), "utf8"));
    expect(index.window.document.querySelector("h1")?.textContent).toContain("Hari libur nasional");
    expect(index.window.document.body.textContent).toContain("2027");
    index.window.close();

    for (const path of holidayYearPaths) {
      const year = Number(path.split("/").pop());
      const data = snapshot.years[year] as HolidayYear;
      const dom = new JSDOM(readFileSync(htmlFile(path), "utf8"));
      const doc = dom.window.document;
      expect(doc.querySelectorAll("[data-holiday-date]")).toHaveLength(data.days.length);
      expect(doc.body.textContent).toContain(data.source.numbers.menteriAgama);
      expect(doc.querySelector(`a[href="/api-store/national-holidays"]`)).toBeTruthy();
      expect(doc.body.textContent).toContain(`year=${year}`);
      dom.window.close();
    }
  });

  it("renders the NIK checker with privacy copy and no NIK in the URL", () => {
    const html = readFileSync(htmlFile("/cek-nik"), "utf8");
    const dom = new JSDOM(html);
    const doc = dom.window.document;
    expect(doc.querySelector("h1")?.textContent).toContain("Cek struktur NIK");
    expect(doc.body.textContent).toContain("tidak menghubungi Dukcapil");
    expect(doc.querySelector("[data-cek-nik-form]")).toBeTruthy();
    expect(doc.querySelector('a[href="/api-store/nik-parser-indonesia"]')).toBeTruthy();
    expect(doc.querySelector('a[href="/blog/arti-nik-ktp"]')).toBeTruthy();
    expect(html).not.toMatch(/[?&]nik=/i);
    dom.window.close();
  });

  it("keeps the cek-nik chunk free of fetch and localStorage", () => {
    const html = readFileSync(htmlFile("/cek-nik"), "utf8");
    const scripts = [...html.matchAll(/<script type="module" src="([^"]+)"/g)].map((match) => match[1]);
    const sources = [
      readFileSync(join(ROOT, "src/scripts/cek-nik.ts"), "utf8"),
      readFileSync(join(ROOT, "src/lib/nikParser.ts"), "utf8"),
      ...scripts.map((src) => readFileSync(join(ROOT, "dist", src.replace(/^\//, "")), "utf8")),
    ].join("\n");
    expect(sources).not.toMatch(/\bfetch\s*\(/);
    expect(sources).not.toMatch(/localStorage/);
    expect(sources).not.toMatch(/sessionStorage/);
    expect(sources).not.toMatch(/document\.cookie/);
  });
});
