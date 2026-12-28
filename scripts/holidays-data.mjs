import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const DEFAULT_DIR = join(process.cwd(), "src/data/holidays");
const WEEKDAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const KINDS = new Set(["libur_nasional", "cuti_bersama"]);

function readJsonFile(path, label) {
  if (!existsSync(path)) throw new Error(`Snapshot hari libur tidak ditemukan: ${label} (${path})`);
  const text = readFileSync(path, "utf8").trim();
  if (!text) throw new Error(`Snapshot hari libur kosong: ${label} (${path})`);
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`Snapshot hari libur rusak: ${label} bukan JSON valid (${error.message})`);
  }
}

function weekdayOf(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  return WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
}

export function validateHolidayYear(snapshot, expectedYear) {
  const fail = (message) => {
    throw new Error(`Snapshot hari libur ${expectedYear} tidak cocok skema: ${message}`);
  };
  if (!snapshot || typeof snapshot !== "object") fail("berkas harus berupa objek");
  if (snapshot.year !== expectedYear) fail(`year harus ${expectedYear}`);
  const source = snapshot.source;
  if (!source || typeof source !== "object") fail("source wajib ada");
  if (typeof source.title !== "string" || !source.title.trim()) fail("source.title wajib diisi");
  for (const key of ["menteriAgama", "menteriKetenagakerjaan", "menteriPanrb"]) {
    if (typeof source.numbers?.[key] !== "string" || !source.numbers[key].trim()) fail(`source.numbers.${key} wajib diisi`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(source.established ?? "")) fail("source.established harus YYYY-MM-DD");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(source.accessed ?? "")) fail("source.accessed harus YYYY-MM-DD");
  if (!Array.isArray(source.urls) || source.urls.length === 0 || source.urls.some((url) => typeof url !== "string" || !url.startsWith("https://"))) {
    fail("source.urls harus berisi URL https");
  }
  if (typeof source.note !== "string" || !source.note.trim()) fail("source.note wajib diisi");
  if (!Array.isArray(snapshot.days) || snapshot.days.length === 0) fail("days kosong");
  const seen = new Set();
  for (const day of snapshot.days) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day.date ?? "")) fail(`tanggal tidak valid: ${day.date}`);
    if (!day.date.startsWith(`${expectedYear}-`)) fail(`tanggal di luar tahun: ${day.date}`);
    if (seen.has(day.date + day.kind)) fail(`entri ganda: ${day.date} ${day.kind}`);
    seen.add(day.date + day.kind);
    if (day.weekday !== weekdayOf(day.date)) fail(`hari ${day.date} tertulis ${day.weekday}, kalender ${weekdayOf(day.date)}`);
    if (typeof day.name !== "string" || !day.name.trim()) fail(`nama kosong pada ${day.date}`);
    if (!KINDS.has(day.kind)) fail(`kind tidak dikenal pada ${day.date}`);
  }
  return snapshot;
}

export function loadHolidaySnapshot(dir = DEFAULT_DIR) {
  const meta = readJsonFile(join(dir, "meta.json"), "meta.json");
  if (!meta || !Array.isArray(meta.years) || meta.years.length === 0) throw new Error("meta.json years kosong");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.snapshotDate ?? "")) throw new Error("meta.snapshotDate harus YYYY-MM-DD");
  const years = {};
  for (const year of meta.years) {
    years[year] = validateHolidayYear(readJsonFile(join(dir, `${year}.json`), `${year}.json`), year);
  }
  return { meta, years };
}

export function holidayYearList(snapshot = loadHolidaySnapshot()) {
  return snapshot.meta.years.map(String);
}
