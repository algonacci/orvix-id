import { beforeEach, describe, expect, it } from "vitest";
import "@/scripts/tracking";

const layer = () => (window as unknown as { dataLayer?: Record<string, string>[] }).dataLayer ?? [];
const click = (html: string) => {
  document.body.innerHTML = html;
  const link = document.querySelector("a")!;
  link.addEventListener("click", (event) => event.preventDefault());
  (link.querySelector("span") ?? link).dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
};

describe("conversion events", () => {
  beforeEach(() => layer().splice(0));

  it("reports WhatsApp clicks without the prefilled message", () => {
    click('<section id="kontak"><a href="https://wa.me/628123?text=NIK%203201"><span>Tanya  kami</span></a></section>');
    expect(layer()).toEqual([{ event: "wa_click", page_path: "/", cta_location: "kontak", cta_label: "Tanya kami" }]);
  });

  it("strips the query from commercial destinations", () => {
    click('<main><a href="https://platform.orvix.id/register?email=a@b.id">Daftar</a></main>');
    expect(layer()).toEqual([{ event: "cta_click", page_path: "/", cta_location: "page", destination: "platform.orvix.id/register" }]);
  });

  it("ignores menu links and ordinary pages", () => {
    click('<nav><a href="/harga">Harga</a></nav>');
    click('<main><a href="/blog/arti-nik-ktp">Baca</a></main>');
    expect(layer()).toEqual([]);
  });
});
