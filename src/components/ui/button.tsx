import { createContext, useContext } from "react";

import {
  Button as GlassButton,
  buttonVariants as glassButtonClass,
} from "@/components/liquid-glass/button.tsx";
import { GlassSurface } from "@/components/liquid-glass/glass-theme.tsx";
import { Toolbar, ToolbarButton } from "@/components/liquid-glass/toolbar.tsx";
import { buttonVariants, type ButtonVariants } from "@/components/ui/button-variants.ts";
import { cn } from "@/lib/cn.ts";
import { CONSOLE_QUERY, useMediaQuery } from "@/lib/use-media-query.ts";

export type ButtonProps = Omit<
  React.ComponentProps<typeof GlassButton>,
  "variant" | "size" | "className"
> &
  ButtonVariants & { className?: string };

// Set by <ButtonGroup toolbar>: its keys become the toolbar's items.
const InToolbar = createContext<"console" | "stacked" | null>(null);

/**
 * A key on the Liquid Glass UI button: glass (chrome), filled (content),
 * plain (inside a group) or primary (accent). See button-variants.ts.
 */
export function Button({ className, variant, size, disabled, children, ...props }: ButtonProps) {
  const inToolbar = useContext(InToolbar);
  const glass = buttonVariants({ variant, size });
  const classes = cn(glass.className, className);
  if (inToolbar)
    // The toolbar item's own metrics (h-9, px-3, text-sm) give way to ours.
    return (
      <ToolbarButton
        disabled={disabled}
        focusableWhenDisabled={inToolbar === "console"}
        className={cn(
          "h-(--lq-button-size) min-w-0 gap-1.5 rounded-(--lq-button-radius) px-(--lq-button-pad) text-(length:--lq-button-font)",
          classes,
        )}
        render={<GlassButton variant={glass.variant} size={glass.size} {...props} />}
      >
        {children}
      </ToolbarButton>
    );
  return (
    <GlassButton
      variant={glass.variant}
      size={glass.size}
      disabled={disabled}
      className={classes}
      {...props}
    >
      {children}
    </GlassButton>
  );
}

/**
 * A link that looks like a key (e.g. "다음 레슨: … →"): the library's button
 * classes on a plain <a>, so it stays a link (no refraction, no button role).
 */
export function ButtonLink({
  className,
  variant,
  size,
  children,
  ...props
}: React.ComponentProps<"a"> & ButtonVariants) {
  const glass = buttonVariants({ variant, size });
  return (
    <a
      data-lq=""
      data-slot="button"
      data-size={glass.size}
      className={glassButtonClass({
        variant: glass.variant,
        size: glass.size,
        className: cn(glass.className, className),
      })}
      {...props}
    >
      <span className="lq-button-grid">
        <span className="lq-button-state" data-current="">
          {children}
        </span>
      </span>
    </a>
  );
}

const groupClass = cn(
  "inline-flex w-auto max-w-none flex-nowrap items-center gap-0.5 rounded-full border-0 p-[3px]",
  "[&>[data-slot=button]]:[--lq-button-size:28px] [&>[data-slot=toolbar-button]]:[--lq-button-size:28px]",
  "phone:[&>[data-slot=button]]:[--lq-button-size:42px] phone:[&>[data-slot=toolbar-button]]:[--lq-button-size:42px]",
);

/**
 * Button group: one glass capsule holding borderless items (`variant="plain"`).
 * With `toolbar` (the deck's transport) it is the library's toolbar: one tab
 * stop, arrow keys between its keys. Otherwise a plain group on the library's
 * glass surface.
 */
export function ButtonGroup({
  className,
  toolbar,
  ...props
}: React.ComponentProps<"div"> & { toolbar?: boolean }) {
  const onConsole = useMediaQuery(CONSOLE_QUERY);
  if (toolbar)
    return (
      <InToolbar.Provider value={onConsole ? "console" : "stacked"}>
        <Toolbar className={cn(groupClass, className)} {...props} />
      </InToolbar.Provider>
    );
  return (
    <GlassSurface
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a row of buttons, not a form fieldset
      role="group"
      data-slot="button-group"
      className={cn(groupClass, "[--lg-radius:999px]", className)}
      {...props}
    />
  );
}
