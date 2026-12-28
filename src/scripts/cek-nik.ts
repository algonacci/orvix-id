import { parseNik, type NikLookup, type NikParseResult } from "@/lib/nikParser";

const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

let lookup: NikLookup | null = null;
let lookupError = false;

async function loadLookup() {
  try {
    const module = await import("@/data/nikWilayahLookup.json");
    lookup = module.default as unknown as NikLookup;
  } catch {
    lookupError = true;
  }
}

function render(result: NikParseResult, resultRoot: HTMLElement, status: HTMLElement) {
  resultRoot.hidden = false;
  resultRoot.replaceChildren();

  if (!result.digits) {
    status.textContent = "Belum ada NIK yang diperiksa.";
    resultRoot.hidden = true;
    return;
  }

  status.textContent = result.structurallyValid
    ? "Struktur 16 digit bisa dibaca. Ini bukan bukti identitas."
    : "Ada bagian yang perlu diperiksa. Lihat daftar di bawah.";

  const list = document.createElement("dl");
  list.className = "grid gap-4 sm:grid-cols-2";

  const rows: [string, string][] = [
    ["Digit terbaca", result.digits || "-"],
    ["Kode wilayah", result.provinceCode && result.regencyCode && result.districtCode ? `${result.provinceCode}.${result.regencyCode}.${result.districtCode}` : "-"],
    ["Provinsi", result.wilayah?.province ?? (lookupError ? "Tabel wilayah gagal dimuat" : lookup ? "Tidak dikenali" : "Memuat tabel wilayah")],
    ["Kabupaten/kota", result.wilayah?.regency ?? "-"],
    ["Kecamatan", result.wilayah?.district ?? "-"],
    ["Jenis kelamin", result.sex ?? "-"],
    ["Tanggal lahir", result.day && result.month ? `${result.day} ${MONTHS[result.month - 1]}` : "-"],
    ["Tahun lahir", result.yearCandidates.length ? `${result.yearCandidates.join(" atau ")} (perkiraan)` : "-"],
    ["Nomor urut", result.serial ?? "-"],
  ];

  for (const [label, value] of rows) {
    const wrap = document.createElement("div");
    wrap.className = "rounded-xl border border-white/10 p-4";
    const dt = document.createElement("dt");
    dt.className = "text-xs font-semibold uppercase tracking-[0.14em] text-text-muted";
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.className = "mt-2 text-sm leading-6 text-foreground";
    dd.textContent = value;
    wrap.append(dt, dd);
    list.append(wrap);
  }
  resultRoot.append(list);

  if (result.issues.length) {
    const issues = document.createElement("ul");
    issues.className = "mt-4 space-y-2 text-sm leading-6 text-text-secondary";
    issues.setAttribute("data-cek-nik-issues", "");
    for (const issue of result.issues) {
      const item = document.createElement("li");
      item.textContent = issue.message;
      issues.append(item);
    }
    resultRoot.append(issues);
  }
}

function bind() {
  const form = document.querySelector<HTMLFormElement>("[data-cek-nik-form]");
  const input = document.querySelector<HTMLInputElement>("[data-cek-nik-input]");
  const status = document.querySelector<HTMLElement>("[data-cek-nik-status]");
  const resultRoot = document.querySelector<HTMLElement>("[data-cek-nik-result]");
  if (!form || !input || !status || !resultRoot) return;

  const run = () => {
    render(parseNik(input.value, lookup), resultRoot, status);
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    run();
  });
  input.addEventListener("input", run);
}

bind();
void loadLookup().then(() => {
  const input = document.querySelector<HTMLInputElement>("[data-cek-nik-input]");
  if (input?.value) input.dispatchEvent(new Event("input"));
});
