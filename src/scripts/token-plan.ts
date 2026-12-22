// Validity picker on /token-plan: same states as the former React PackagePicker.
const picker = document.querySelector<HTMLElement>("[data-package-picker]");
if (picker) {
  const radios = [...picker.querySelectorAll<HTMLInputElement>('input[name="validity"]')];
  const cards = [...picker.querySelectorAll<HTMLElement>("article[data-variants]")].map((card) => {
    const templates = [...card.querySelectorAll<HTMLTemplateElement>("template[data-unavailable]")];
    return { card, link: card.querySelector<HTMLElement>("[data-available]"), templates, inserted: [] as Element[] };
  });

  const select = (selection: string) => {
    for (const radio of radios) radio.checked = radio.value === selection;
    for (const entry of cards) {
      const available = entry.card.dataset.variants!.split(" ").includes(selection);
      for (const variant of entry.card.querySelectorAll<HTMLElement>("[data-variant]")) variant.hidden = variant.dataset.variant !== selection;
      if (available === !entry.inserted.length) continue;
      if (available) {
        entry.inserted.forEach((node) => node.remove());
        entry.inserted = [];
        entry.templates[entry.templates.length - 1].before(entry.link!);
      } else {
        entry.link?.remove();
        entry.inserted = entry.templates.map((template) => {
          const node = template.content.firstElementChild!.cloneNode(true) as Element;
          template.before(node);
          return node;
        });
      }
    }
  };

  for (const radio of radios) radio.addEventListener("change", () => select(radio.value));
  picker.addEventListener("click", (event) => {
    if (!(event.target as HTMLElement).closest("[data-show-expiring]")) return;
    select("expiring");
    radios.find((radio) => radio.value === "expiring")?.focus();
  });
  select("expiring");
}
