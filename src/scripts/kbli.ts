import { kbliTopics } from "@/data/kbli/seo.mjs";
import { searchCodes } from "@/lib/directorySearch";

const input = document.querySelector<HTMLInputElement>("[data-kbli-search]");
const status = document.querySelector<HTMLElement>("[data-kbli-status]");
const list = document.querySelector<HTMLElement>("[data-kbli-results]");
const hint = status?.textContent ?? "";
let codes: string[][] | null = null;

async function run() {
  if (!input || !status || !list) return;
  if (input.value.trim().length < 2) {
    list.hidden = true;
    status.textContent = hint;
    return;
  }
  try {
    codes ??= (await import("@/data/kbli/codes.json")).default as string[][];
  } catch {
    status.textContent = "Daftar kode gagal dimuat. Muat ulang halaman lalu coba lagi.";
    return;
  }
  const { total, items } = searchCodes(codes, input.value, kbliTopics);
  list.hidden = !total;
  list.replaceChildren(...items.map(([code, title]) => {
    const row = document.createElement("li");
    row.className = "flex gap-5 py-3 text-sm leading-6";
    const number = document.createElement("span");
    number.className = "font-mono text-base text-primary";
    number.textContent = code;
    const name = document.createElement("span");
    name.className = "text-text-secondary";
    name.textContent = title;
    row.append(number, name);
    return row;
  }));
  status.textContent = !total
    ? "Tidak ada kode yang cocok. Coba kata lain, misalnya “perdagangan” atau “jasa”."
    : total > items.length ? `${total} kode cocok, ditampilkan ${items.length} teratas. Tambah kata untuk mempersempit.` : `${total} kode cocok.`;
}

input?.addEventListener("input", () => void run());
