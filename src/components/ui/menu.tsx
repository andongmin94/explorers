import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { useId } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/liquid-glass/dropdown-menu.tsx";
import { tactilePress } from "@/components/liquid-glass/tactile-press.ts";
import { cn } from "@/lib/cn.ts";

/** The Liquid Glass UI dropdown menu. */
export const Menu = DropdownMenu;
export const MenuTrigger = DropdownMenuTrigger;

/**
 * The menu's glass card. It renders into GlassTheme's portal host under
 * <body>, so it never inherits the trigger's surroundings (the switcher sits
 * in the page's <h1>, whose heading must not contain the menu). `aria-label`
 * names the menu (the popup otherwise names itself after its trigger).
 */
export function MenuContent({
  className,
  children,
  side = "bottom",
  align = "start",
  sideOffset = 10,
  "aria-label": label,
  ...props
}: Omit<React.ComponentProps<typeof DropdownMenuContent>, "className" | "children"> & {
  className?: string;
  children?: React.ReactNode;
}) {
  const labelId = useId();
  return (
    <DropdownMenuContent
      aria-labelledby={label ? labelId : undefined}
      side={side}
      align={align}
      sideOffset={sideOffset}
      className={cn("w-[max(var(--anchor-width,0px),260px)] font-sans", className)}
      {...props}
    >
      {label && (
        <span id={labelId} hidden>
          {label}
        </span>
      )}
      {children}
    </DropdownMenuContent>
  );
}

/** A menu item that is a link: the library's item look on Base UI's link item. */
export function MenuLinkItem({
  className,
  ...props
}: Omit<React.ComponentProps<typeof MenuPrimitive.LinkItem>, "className"> & {
  className?: string;
}) {
  return (
    <MenuPrimitive.LinkItem
      data-lq=""
      data-lq-option=""
      data-slot="dropdown-menu-item"
      className={cn(
        "relative flex min-h-[34px] min-w-0 cursor-default items-center gap-2 rounded-[var(--lq-small-radius)] border border-transparent px-2.5 py-1",
        "text-control font-medium text-[var(--lg-foreground)] no-underline outline-none select-none",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50 phone:min-h-11",
        className,
      )}
      {...props}
      {...tactilePress(props, { spot: true })}
    />
  );
}
