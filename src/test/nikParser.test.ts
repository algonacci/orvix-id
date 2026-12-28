import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseNik, type NikLookup } from "@/lib/nikParser";
import { ROOT } from "../../scripts/routes.mjs";

const lookup = JSON.parse(readFileSync(join(ROOT, "src/data/nikWilayahLookup.json"), "utf8")) as NikLookup;

describe("parseNik", () => {
  it("reads a valid male NIK and maps the district code", () => {
    const result = parseNik("3171011508950001", lookup);
    expect(result.structurallyValid).toBe(true);
    expect(result.sex).toBe("laki-laki");
    expect(result.day).toBe(15);
    expect(result.month).toBe(8);
    expect(result.yearCandidates).toEqual([1995]);
    expect(result.wilayah).toEqual({
      code: "317101",
      province: "Daerah Khusus Ibukota Jakarta",
      regency: "Kota Administrasi Jakarta Pusat",
      district: "Gambir",
    });
    expect(result.issues).toEqual([]);
  });

  it("reads a valid female NIK with day plus 40", () => {
    const result = parseNik("3171015508950001", lookup);
    expect(result.structurallyValid).toBe(true);
    expect(result.sex).toBe("perempuan");
    expect(result.day).toBe(15);
    expect(result.month).toBe(8);
  });

  it("rejects the wrong length", () => {
    const result = parseNik("317101150895000", lookup);
    expect(result.structurallyValid).toBe(false);
    expect(result.issues.some((issue) => issue.code === "length")).toBe(true);
  });

  it("accepts 29 February in a leap year and rejects it otherwise", () => {
    const leap = parseNik("3171012902040001", lookup);
    expect(leap.structurallyValid).toBe(true);
    expect(leap.day).toBe(29);
    expect(leap.month).toBe(2);
    expect(leap.yearCandidates).toContain(2004);

    const invalid = parseNik("3171012902010001", lookup);
    expect(invalid.structurallyValid).toBe(false);
    expect(invalid.issues.some((issue) => issue.code === "calendar")).toBe(true);
  });

  it("flags an unknown wilayah code", () => {
    const result = parseNik("8801011508950001", lookup);
    expect(result.wilayah).toBeNull();
    expect(result.issues.some((issue) => issue.code === "wilayah")).toBe(true);
  });
});
