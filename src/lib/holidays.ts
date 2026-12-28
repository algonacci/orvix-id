export type HolidayKind = "libur_nasional" | "cuti_bersama";

export type HolidayDay = {
  date: string;
  weekday: string;
  name: string;
  kind: HolidayKind;
};

export type HolidayYear = {
  year: number;
  source: {
    title: string;
    numbers: { menteriAgama: string; menteriKetenagakerjaan: string; menteriPanrb: string };
    established: string;
    accessed: string;
    urls: string[];
    note: string;
  };
  days: HolidayDay[];
};

export type LongWeekend = {
  start: string;
  end: string;
  length: number;
  dates: string[];
  labels: string[];
};

const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

export function formatHolidayDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

export function kindLabel(kind: HolidayKind) {
  return kind === "libur_nasional" ? "Libur nasional" : "Cuti bersama";
}

export function daysByMonth(days: HolidayDay[]) {
  const groups = new Map<number, HolidayDay[]>();
  for (const day of days) {
    const month = Number(day.date.slice(5, 7));
    const list = groups.get(month) ?? [];
    list.push(day);
    groups.set(month, list);
  }
  return [...groups.entries()].map(([month, items]) => ({ month, name: MONTHS[month - 1], items }));
}

function isoDate(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function addDays(iso: string, amount: number) {
  const [year, month, day] = iso.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + amount));
  return isoDate(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate());
}

function weekdayIndex(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function longWeekends(year: number, days: HolidayDay[]): LongWeekend[] {
  const byDate = new Map<string, HolidayDay[]>();
  for (const day of days) {
    const list = byDate.get(day.date) ?? [];
    list.push(day);
    byDate.set(day.date, list);
  }
  const start = `${year}-01-01`;
  const end = `${year}-12-31`;
  const ranges: LongWeekend[] = [];
  let cursor = start;
  let run: string[] = [];

  const flush = () => {
    if (run.length >= 3) {
      const labels = run.flatMap((date) => (byDate.get(date) ?? []).map((item) => `${formatHolidayDate(date)}: ${item.name} (${kindLabel(item.kind)})`));
      ranges.push({ start: run[0], end: run[run.length - 1], length: run.length, dates: [...run], labels });
    }
    run = [];
  };

  while (cursor <= end) {
    const weekend = weekdayIndex(cursor) === 0 || weekdayIndex(cursor) === 6;
    const marked = byDate.has(cursor);
    if (weekend || marked) run.push(cursor);
    else flush();
    cursor = addDays(cursor, 1);
  }
  flush();
  return ranges;
}

export function holidayCurl(year: number) {
  return `curl "https://api.orvix.id/v1/holidays?year=${year}&kind=cuti_bersama" \\\n  -H "Authorization: Bearer $ORVIX_API_KEY"`;
}

export function sourceLine(source: HolidayYear["source"]) {
  return `SKB 3 Menteri Nomor ${source.numbers.menteriAgama} (Menteri Agama), Nomor ${source.numbers.menteriKetenagakerjaan} (Menteri Ketenagakerjaan), dan Nomor ${source.numbers.menteriPanrb} (Menteri PANRB), ditetapkan ${source.established}.`;
}
