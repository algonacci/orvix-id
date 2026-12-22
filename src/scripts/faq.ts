// Single, collapsible accordion with the former Radix keyboard model (arrows wrap, Home/End).
for (const root of document.querySelectorAll<HTMLElement>("[data-faq]")) {
  const triggers = [...root.querySelectorAll<HTMLButtonElement>(".faq-trigger")];
  const setOpen = (trigger: HTMLButtonElement, open: boolean) => {
    const state = open ? "open" : "closed";
    const content = document.getElementById(trigger.getAttribute("aria-controls") ?? "");
    for (const node of [trigger.closest<HTMLElement>("[data-faq-item]"), trigger.parentElement, trigger, content]) if (node) node.dataset.state = state;
    trigger.setAttribute("aria-expanded", String(open));
  };
  root.addEventListener("click", (event) => {
    const trigger = (event.target as HTMLElement).closest<HTMLButtonElement>(".faq-trigger");
    if (!trigger || !triggers.includes(trigger)) return;
    const open = trigger.getAttribute("aria-expanded") !== "true";
    for (const item of triggers) setOpen(item, item === trigger && open);
  });
  root.addEventListener("keydown", (event) => {
    const index = triggers.indexOf(event.target as HTMLButtonElement);
    if (index < 0) return;
    const last = triggers.length - 1;
    const next = { ArrowDown: index === last ? 0 : index + 1, ArrowUp: index === 0 ? last : index - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    triggers[next].focus();
  });
}
