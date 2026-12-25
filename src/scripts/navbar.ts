// Product dropdown (desktop) and mobile navigation. Keyboard, aria-* and the modal behaviour follow the former Radix menu.
const trigger = document.getElementById("product-menu-trigger") as HTMLButtonElement | null;
const menuTemplate = document.getElementById("product-menu-template") as HTMLTemplateElement | null;
let menu: HTMLElement | null = null;
let typed = "";
let typedTimer: ReturnType<typeof setTimeout> | undefined;
let hidden: Element[] = [];

const menuItems = () => (menu ? [...menu.querySelectorAll<HTMLElement>('[role="menuitem"]')] : []);

function place() {
  if (!menu || !trigger) return;
  const rect = trigger.getBoundingClientRect();
  const left = rect.left + rect.width / 2 - menu.offsetWidth / 2;
  const ratio = window.devicePixelRatio || 1;
  const snap = (value: number) => Math.round(value * ratio) / ratio;
  menu.style.left = `${snap(Math.max(0, Math.min(left, document.documentElement.clientWidth - menu.offsetWidth)))}px`;
  menu.style.top = `${snap(rect.bottom + 20)}px`;
}

function highlight(item: HTMLElement | null) {
  for (const other of menuItems()) other.toggleAttribute("data-highlighted", other === item);
  (item ?? menu)?.focus();
}

function closeMenu(returnFocus: boolean) {
  if (!menu || !trigger) return;
  menu.remove();
  menu = null;
  document.body.style.pointerEvents = "";
  hidden.forEach((node) => node.removeAttribute("aria-hidden"));
  hidden = [];
  trigger.setAttribute("aria-expanded", "false");
  trigger.dataset.state = "closed";
  trigger.removeAttribute("aria-controls");
  document.removeEventListener("pointerdown", outside, true);
  window.removeEventListener("resize", resize);
  if (returnFocus) trigger.focus();
}

function outside(event: PointerEvent) {
  const target = event.target as Node;
  if (menu && !menu.contains(target) && !trigger?.contains(target)) closeMenu(false);
}

const resize = () => closeMenu(false);

function openMenu(focusFirst: boolean) {
  if (menu || !trigger || !menuTemplate) return;
  menu = (menuTemplate.content.firstElementChild as HTMLElement).cloneNode(true) as HTMLElement;
  Object.assign(menu.style, { position: "fixed", outline: "none", pointerEvents: "auto" });
  document.body.append(menu);
  document.body.style.pointerEvents = "none";
  hidden = [...document.body.children].filter((node) => node !== menu && !node.hasAttribute("aria-hidden") && !["SCRIPT", "STYLE", "TEMPLATE"].includes(node.tagName));
  hidden.forEach((node) => node.setAttribute("aria-hidden", "true"));
  place();
  trigger.setAttribute("aria-expanded", "true");
  trigger.dataset.state = "open";
  trigger.setAttribute("aria-controls", menu.id);
  menu.addEventListener("keydown", menuKeydown);
  menu.addEventListener("pointermove", (event) => {
    const item = (event.target as HTMLElement).closest<HTMLElement>('[role="menuitem"]');
    if (item && item !== document.activeElement) highlight(item);
  });
  menu.addEventListener("pointerleave", () => highlight(null));
  menu.addEventListener("click", (event) => {
    if ((event.target as HTMLElement).closest('[role="menuitem"]')) closeMenu(false);
  });
  document.addEventListener("pointerdown", outside, true);
  window.addEventListener("resize", resize);
  highlight(focusFirst ? menuItems()[0] : null);
}

function menuKeydown(event: KeyboardEvent) {
  const items = menuItems();
  const index = items.indexOf(document.activeElement as HTMLElement);
  const move = (next: number) => { event.preventDefault(); highlight(items[next]); };
  if (event.key === "ArrowDown") move(index < 0 ? 0 : Math.min(index + 1, items.length - 1));
  else if (event.key === "ArrowUp") move(index < 0 ? items.length - 1 : Math.max(index - 1, 0));
  else if (event.key === "Home" || event.key === "PageUp") move(0);
  else if (event.key === "End" || event.key === "PageDown") move(items.length - 1);
  else if (event.key === "Escape") { event.preventDefault(); closeMenu(true); }
  else if (event.key === "Tab") event.preventDefault();
  else if ((event.key === "Enter" || event.key === " ") && index >= 0) { event.preventDefault(); items[index].click(); }
  else if (event.key.length === 1 && !event.ctrlKey && !event.altKey && !event.metaKey) {
    clearTimeout(typedTimer);
    typed += event.key.toLowerCase();
    typedTimer = setTimeout(() => { typed = ""; }, 1000);
    const ordered = [...items.slice(index + 1), ...items.slice(0, index + 1)];
    const match = ordered.find((item) => item.textContent?.trim().toLowerCase().startsWith(typed));
    if (match) highlight(match);
  }
}

trigger?.addEventListener("pointerdown", (event) => {
  if (event.button !== 0 || event.ctrlKey) return;
  if (menu) closeMenu(false);
  else { event.preventDefault(); openMenu(false); }
});
// Screen readers and voice control send only a click, with detail 0.
trigger?.addEventListener("click", (event) => { if (event.detail === 0 && !menu) openMenu(true); });
trigger?.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    if (menu) closeMenu(true); else openMenu(true);
  } else if (event.key === "ArrowDown") {
    event.preventDefault();
    openMenu(true);
  }
});

const toggle = document.getElementById("mobile-navigation-toggle");
const panelTemplate = document.getElementById("mobile-navigation-template") as HTMLTemplateElement | null;
const icons = document.getElementById("mobile-navigation-icons") as HTMLTemplateElement | null;

function setMobile(open: boolean) {
  if (!toggle || !panelTemplate || !icons) return;
  const current = document.getElementById("mobile-navigation");
  if (open === Boolean(current)) return;
  if (open) {
    const panel = (panelTemplate.content.firstElementChild as HTMLElement).cloneNode(true) as HTMLElement;
    panel.addEventListener("keydown", (event) => { if (event.key === "Escape") setMobile(false); });
    panel.addEventListener("click", (event) => { if ((event.target as HTMLElement).closest("a")) setMobile(false); });
    panelTemplate.before(panel);
  } else current?.remove();
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", (open ? toggle.dataset.labelClose : toggle.dataset.labelOpen) ?? "");
  toggle.replaceChildren(icons.content.children[open ? 1 : 0].cloneNode(true));
}

toggle?.addEventListener("click", () => setMobile(!document.getElementById("mobile-navigation")));
document.querySelector("[data-close-mobile-nav]")?.addEventListener("click", () => setMobile(false));
