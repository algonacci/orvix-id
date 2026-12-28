export type NikIssue = { code: string; message: string };

export type NikWilayahHit = {
  code: string;
  province: string;
  regency: string;
  district: string;
};

export type NikParseResult = {
  input: string;
  digits: string;
  structurallyValid: boolean;
  provinceCode: string | null;
  regencyCode: string | null;
  districtCode: string | null;
  wilayah: NikWilayahHit | null;
  day: number | null;
  month: number | null;
  yearTwoDigit: string | null;
  yearCandidates: number[];
  sex: "laki-laki" | "perempuan" | null;
  serial: string | null;
  issues: NikIssue[];
};

export type NikLookup = Record<string, [string, string, string]>;

const MONTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function isLeap(year: number) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(year: number, month: number) {
  if (month === 2 && isLeap(year)) return 29;
  return MONTHS[month - 1] ?? 0;
}

function calendarValid(year: number, month: number, day: number) {
  return month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month);
}

export function parseNik(raw: string, lookup: NikLookup | null = null, asOfYear = 2026): NikParseResult {
  const input = raw ?? "";
  const digits = input.replace(/\D/g, "");
  const issues: NikIssue[] = [];

  if (!digits) {
    issues.push({ code: "empty", message: "Masukkan 16 digit NIK." });
  } else if (digits.length !== 16) {
    issues.push({ code: "length", message: `NIK harus 16 digit. Saat ini ${digits.length} digit.` });
  }
  if (input && /\D/.test(input.replace(/\s/g, ""))) {
    issues.push({ code: "numeric", message: "NIK hanya boleh berisi angka." });
  }

  const ready = digits.length === 16;
  const provinceCode = ready ? digits.slice(0, 2) : null;
  const regencyCode = ready ? digits.slice(2, 4) : null;
  const districtCode = ready ? digits.slice(4, 6) : null;
  const wilayahCode = ready ? digits.slice(0, 6) : null;
  const dayCode = ready ? Number(digits.slice(6, 8)) : null;
  const month = ready ? Number(digits.slice(8, 10)) : null;
  const yearTwoDigit = ready ? digits.slice(10, 12) : null;
  const serial = ready ? digits.slice(12, 16) : null;

  let sex: NikParseResult["sex"] = null;
  let day: number | null = null;
  if (ready && dayCode !== null) {
    if (dayCode >= 1 && dayCode <= 31) {
      sex = "laki-laki";
      day = dayCode;
    } else if (dayCode >= 41 && dayCode <= 71) {
      sex = "perempuan";
      day = dayCode - 40;
    } else {
      issues.push({ code: "day_code", message: "Digit tanggal lahir tidak sesuai aturan NIK. Laki-laki memakai 01 sampai 31, perempuan 41 sampai 71." });
    }
  }

  if (ready && month !== null && (month < 1 || month > 12)) {
    issues.push({ code: "month", message: "Bulan lahir pada NIK harus 01 sampai 12." });
  }

  const yearCandidates: number[] = [];
  if (ready && day && month && month >= 1 && month <= 12 && yearTwoDigit) {
    const yy = Number(yearTwoDigit);
    for (const century of [1900, 2000]) {
      const year = century + yy;
      if (year <= asOfYear && calendarValid(year, month, day)) yearCandidates.push(year);
    }
    if (yearCandidates.length === 0) {
      issues.push({ code: "calendar", message: "Tanggal lahir pada NIK tidak ada di kalender, termasuk pemeriksaan tahun kabisat." });
    }
  }

  let wilayah: NikWilayahHit | null = null;
  if (ready && wilayahCode) {
    if (wilayahCode.startsWith("99")) {
      issues.push({ code: "overseas", message: "Kode 99 menandai WNI di luar negeri. Tabel wilayah dalam negeri di situs ini tidak memuat kode tersebut." });
    } else if (lookup) {
      const hit = lookup[wilayahCode];
      if (hit) wilayah = { code: wilayahCode, province: hit[0], regency: hit[1], district: hit[2] };
      else issues.push({ code: "wilayah", message: "Kode wilayah pada NIK tidak dikenali di snapshot Kemendagri yang dipakai situs ini." });
    }
  }

  const blocking = issues.filter((issue) => issue.code !== "overseas" && issue.code !== "wilayah");
  return {
    input,
    digits,
    structurallyValid: ready && blocking.length === 0 && yearCandidates.length > 0 && sex !== null,
    provinceCode,
    regencyCode,
    districtCode,
    wilayah,
    day,
    month,
    yearTwoDigit,
    yearCandidates,
    sex,
    serial,
    issues,
  };
}
