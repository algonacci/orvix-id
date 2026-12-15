import { type ReactElement, useRef } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Link } from "react-router-dom";
import { navigation } from "@/data/siteContent";

export default function ProductMenu({ children, keyboard }: { children: ReactElement; keyboard: boolean }) {
  // Radix did not observe the keydown that triggered this first lazy import.
  const focusFirst = useRef(keyboard);
  return (
    <DropdownMenu.Root defaultOpen>
      <DropdownMenu.Trigger asChild>{children}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          sideOffset={20}
          onFocus={(event) => {
            if (focusFirst.current && event.target === event.currentTarget) {
              focusFirst.current = false;
              event.currentTarget.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
            }
          }}
          className="z-[60] w-52 rounded-xl border border-white/10 bg-[#0a1224] p-2 shadow-2xl">
          {navigation.products.map((item) => (
            <DropdownMenu.Item key={item.path} asChild>
              <Link to={item.path} className="block rounded-lg px-3 py-2.5 text-sm text-text-secondary outline-none data-[highlighted]:bg-white/[0.06] data-[highlighted]:text-foreground">{item.label}</Link>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
