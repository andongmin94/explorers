"use client";

import { useGlassPortal } from "@/components/liquid-glass/glass-theme.tsx";
import * as React from "react";
import { Menu as DropdownMenuPrimitive } from "@base-ui/react/menu";
import { useDirection } from "@base-ui/react/direction-provider";

import { Glass } from "glisse";
import { cn, mergeClassName } from "@/components/liquid-glass/component-utils.ts";
import { tactilePress } from "@/components/liquid-glass/tactile-press.ts";
import "@/components/liquid-glass/glass-overlay.css";

type DropdownMenuPositionerProps = Pick<
  DropdownMenuPrimitive.Positioner.Props,
  "align" | "alignOffset" | "side" | "sideOffset"
>;

type DropdownMenuContentProps = DropdownMenuPrimitive.Popup.Props & DropdownMenuPositionerProps;

function DropdownMenu<Payload>(props: DropdownMenuPrimitive.Root.Props<Payload>) {
  return <DropdownMenuPrimitive.Root data-lq="" data-slot="dropdown-menu" {...props} />;
}

function DropdownMenuPortal(props: DropdownMenuPrimitive.Portal.Props) {
  return (
    <DropdownMenuPrimitive.Portal
      container={useGlassPortal()}
      data-lq=""
      data-slot="dropdown-menu-portal"
      {...props}
    />
  );
}

function DropdownMenuTrigger<Payload>(props: DropdownMenuPrimitive.Trigger.Props<Payload>) {
  return (
    <DropdownMenuPrimitive.Trigger
      data-lq=""
      data-slot="dropdown-menu-trigger"
      {...props}
      {...tactilePress(props)}
    />
  );
}

function DropdownMenuContent({
  className,
  align = "start",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 8,
  ...props
}: DropdownMenuContentProps) {
  const direction = useDirection();
  return (
    <DropdownMenuPrimitive.Portal container={useGlassPortal()}>
      <DropdownMenuPrimitive.Positioner
        dir={direction}
        align={align}
        alignOffset={alignOffset}
        collisionPadding={8}
        className="isolate z-50 outline-none"
        side={side}
        sideOffset={sideOffset}
      >
        <DropdownMenuPrimitive.Popup
          dir={direction}
          data-lq=""
          data-lq-overlay=""
          data-slot="dropdown-menu-content"
          render={<Glass />}
          className={mergeClassName<DropdownMenuPrimitive.Popup.State>(
            "max-h-[var(--available-height)] max-w-[min(calc(100vw-1.5rem),24rem,var(--available-width))] min-w-[min(9rem,var(--available-width))] overflow-x-hidden overflow-y-auto overscroll-contain rounded-[var(--lq-panel-radius)] border border-[color:var(--lg-border)] bg-[var(--lg-surface)] p-1.5 text-[var(--lg-foreground)] outline-none",
            className,
          )}
          {...props}
        />
      </DropdownMenuPrimitive.Positioner>
    </DropdownMenuPrimitive.Portal>
  );
}

function DropdownMenuGroup(props: DropdownMenuPrimitive.Group.Props) {
  return <DropdownMenuPrimitive.Group data-lq="" data-slot="dropdown-menu-group" {...props} />;
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: DropdownMenuPrimitive.Item.Props & {
  inset?: boolean;
  variant?: "default" | "destructive";
}) {
  return (
    <DropdownMenuPrimitive.Item
      data-lq=""
      data-lq-option=""
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={mergeClassName<DropdownMenuPrimitive.Item.State>(
        "relative flex min-h-10 min-w-0 [overflow-wrap:anywhere] cursor-default items-center gap-2 rounded-[var(--lq-small-radius)] border border-transparent px-2.5 py-2 text-sm outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[inset=true]:ps-8 data-[variant=destructive]:text-[var(--lg-danger)] [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...props}
      {...tactilePress(props, { spot: true })}
    />
  );
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  ...props
}: DropdownMenuPrimitive.CheckboxItem.Props) {
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-lq=""
      data-lq-option=""
      data-slot="dropdown-menu-checkbox-item"
      checked={checked}
      className={mergeClassName<DropdownMenuPrimitive.CheckboxItem.State>(
        "relative flex min-h-10 min-w-0 [overflow-wrap:anywhere] cursor-default items-center gap-2 rounded-[var(--lq-small-radius)] border border-transparent py-2 pe-2.5 ps-8 text-sm outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      {...props}
      {...tactilePress(props, { spot: true })}
    >
      <span className="pointer-events-none absolute start-2.5 grid size-4 place-items-center text-[var(--lg-accent)]">
        <DropdownMenuPrimitive.CheckboxItemIndicator>
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5 12 4 4L19 6" />
          </svg>
        </DropdownMenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  );
}

function DropdownMenuRadioGroup(props: DropdownMenuPrimitive.RadioGroup.Props) {
  return (
    <DropdownMenuPrimitive.RadioGroup data-lq="" data-slot="dropdown-menu-radio-group" {...props} />
  );
}

function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: DropdownMenuPrimitive.RadioItem.Props) {
  return (
    <DropdownMenuPrimitive.RadioItem
      data-lq=""
      data-lq-option=""
      data-slot="dropdown-menu-radio-item"
      className={mergeClassName<DropdownMenuPrimitive.RadioItem.State>(
        "relative flex min-h-10 min-w-0 [overflow-wrap:anywhere] cursor-default items-center gap-2 rounded-[var(--lq-small-radius)] border border-transparent py-2 pe-2.5 ps-8 text-sm outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      {...props}
      {...tactilePress(props, { spot: true })}
    >
      <span className="pointer-events-none absolute start-2.5 grid size-4 place-items-center text-[var(--lg-accent)]">
        <DropdownMenuPrimitive.RadioItemIndicator>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="12" r="4" />
          </svg>
        </DropdownMenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  );
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: DropdownMenuPrimitive.GroupLabel.Props & {
  inset?: boolean;
}) {
  return (
    <DropdownMenuPrimitive.GroupLabel
      data-lq=""
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={mergeClassName<DropdownMenuPrimitive.GroupLabel.State>(
        "px-2.5 py-1.5 text-xs font-semibold text-[var(--lg-muted)] data-[inset=true]:ps-8",
        className,
      )}
      {...props}
    />
  );
}

function DropdownMenuSeparator({ className, ...props }: DropdownMenuPrimitive.Separator.Props) {
  return (
    <DropdownMenuPrimitive.Separator
      data-lq=""
      data-slot="dropdown-menu-separator"
      className={mergeClassName<DropdownMenuPrimitive.Separator.State>(
        "-mx-1 my-1 h-px bg-[var(--lg-border)]",
        className,
      )}
      {...props}
    />
  );
}

function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-lq=""
      data-slot="dropdown-menu-shortcut"
      className={cn(
        "ms-auto shrink-0 whitespace-nowrap text-xs tracking-widest text-[var(--lg-muted)]",
        className,
      )}
      {...props}
    />
  );
}

function DropdownMenuSub(props: DropdownMenuPrimitive.SubmenuRoot.Props) {
  return <DropdownMenuPrimitive.SubmenuRoot data-lq="" data-slot="dropdown-menu-sub" {...props} />;
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: DropdownMenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean;
}) {
  return (
    <DropdownMenuPrimitive.SubmenuTrigger
      data-lq=""
      data-lq-option=""
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={mergeClassName<DropdownMenuPrimitive.SubmenuTrigger.State>(
        "flex min-h-10 min-w-0 [overflow-wrap:anywhere] cursor-default items-center gap-2 rounded-[var(--lq-small-radius)] border border-transparent px-2.5 py-2 text-sm outline-none select-none data-[inset=true]:ps-8",
        className,
      )}
      {...props}
      {...tactilePress(props, { spot: true })}
    >
      {children}
      <svg
        aria-hidden="true"
        className="ms-auto size-4 shrink-0 text-[var(--lg-muted)] rtl:rotate-180"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m9 5 7 7-7 7" />
      </svg>
    </DropdownMenuPrimitive.SubmenuTrigger>
  );
}

function DropdownMenuSubContent({
  className,
  align = "start",
  alignOffset = -4,
  side = "inline-end",
  sideOffset = 8,
  ...props
}: DropdownMenuContentProps) {
  const direction = useDirection();
  return (
    <DropdownMenuPrimitive.Portal container={useGlassPortal()}>
      <DropdownMenuPrimitive.Positioner
        dir={direction}
        align={align}
        alignOffset={alignOffset}
        collisionPadding={8}
        className="isolate z-50 outline-none"
        side={side}
        sideOffset={sideOffset}
      >
        <DropdownMenuPrimitive.Popup
          dir={direction}
          data-lq=""
          data-lq-overlay=""
          data-slot="dropdown-menu-sub-content"
          render={<Glass />}
          className={mergeClassName<DropdownMenuPrimitive.Popup.State>(
            "max-h-[var(--available-height)] max-w-[min(calc(100vw-1.5rem),24rem,var(--available-width))] min-w-[min(9rem,var(--available-width))] overflow-x-hidden overflow-y-auto overscroll-contain rounded-[var(--lq-panel-radius)] border border-[color:var(--lg-border)] bg-[var(--lg-surface)] p-1.5 text-[var(--lg-foreground)] outline-none",
            className,
          )}
          {...props}
        />
      </DropdownMenuPrimitive.Positioner>
    </DropdownMenuPrimitive.Portal>
  );
}

export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
};
