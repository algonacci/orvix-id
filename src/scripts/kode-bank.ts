import { matches } from "@/lib/directorySearch";

const input = document.querySelector<HTMLInputElement>("[data-bank-search]");
const status = document.querySelector<HTMLElement>("[data-bank-status]");
const rows = [...document.querySelectorAll<HTMLElement>("[data-bank]")];

input?.addEventListener("input", () => {
  let shown = 0;
  for (const row of rows) {
    row.hidden = !matches(row.dataset.bank ?? "", input.value);
    if (!row.hidden) shown += 1;
  }
  if (status) status.textContent = shown ? `Menampilkan ${shown} bank.` : "Bank tidak ditemukan. Coba nama singkat atau kode 3 digit.";
});
