"use client";

import { Toggle as Primitive } from "@base-ui/react/toggle";
import { cn, mergeClassName } from "@/components/liquid-glass/component-utils.ts";
import { tactilePress } from "@/components/liquid-glass/tactile-press.ts";
import "@/components/liquid-glass/control-state.css";

const sizes = {
  sm: "min-h-8 min-w-8 px-2.5 py-1 text-xs [--toggle-icon-size:0.875rem]",
  default: "min-h-10 min-w-10 px-3 py-2 text-sm [--toggle-icon-size:1rem]",
  lg: "min-h-12 min-w-12 px-4 py-3 text-base [--toggle-icon-size:1.25rem]",
} as const;
type ToggleProps<Value extends string = string> = Primitive.Props<Value> & {
  size?: keyof typeof sizes;
};

function Toggle<Value extends string = string>({
  className,
  size = "default",
  ...props
}: ToggleProps<Value>) {
  return (
    <Primitive
      data-lq=""
      data-slot="toggle"
      data-size={size}
      className={mergeClassName<Primitive.State>(
        cn(
          "relative inline-flex h-auto max-w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[var(--lg-radius)] border border-[color:var(--lg-border)] bg-[var(--lg-surface)] font-semibold leading-5 tracking-normal text-center [overflow-wrap:anywhere] text-[var(--lg-foreground)] [box-shadow:var(--lq-control-shadow)] outline-hidden transition-[color,box-shadow,background-color,border-color] duration-[var(--lq-duration)] motion-reduce:transition-none hover:not-data-pressed:not-data-disabled:bg-[var(--lq-soft)] active:not-data-pressed:not-data-disabled:[box-shadow:var(--lq-inset-shadow)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-3px] focus-visible:outline-[color:var(--lg-focus)] data-pressed:border-[color:var(--lg-accent)] data-pressed:bg-[var(--lq-selected)] data-pressed:text-[var(--lg-accent)] data-pressed:[box-shadow:var(--lq-inset-shadow)] data-disabled:pointer-events-none data-disabled:opacity-50 data-disabled:shadow-none data-disabled:border-[color:var(--lg-muted)]/30 [&_svg]:block [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-[var(--toggle-icon-size)]",
          sizes[size],
          "leading-5",
        ),
        className,
      )}
      {...props}
      {...tactilePress(props, { spot: true })}
    />
  );
}
export { Toggle };
export type { ToggleProps };
