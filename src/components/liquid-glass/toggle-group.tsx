"use client";

import { ToggleGroup as Primitive } from "@base-ui/react/toggle-group";
import { Toggle } from "@/components/liquid-glass/toggle.tsx";
import { mergeClassName } from "@/components/liquid-glass/component-utils.ts";

function ToggleGroup<Value extends string = string>({
  className,
  ...props
}: Primitive.Props<Value>) {
  return (
    <Primitive
      data-lq=""
      data-slot="toggle-group"
      className={mergeClassName<Primitive.State>(
        "inline-flex w-fit max-w-full flex-wrap items-stretch gap-1 rounded-[var(--lg-radius)] border border-[color:var(--lg-border)] bg-[var(--lq-inset)] p-1 [box-shadow:inset_0_1px_2px_var(--lq-edge-shadow)] data-[orientation=vertical]:flex-col [&>[data-slot=toggle]]:rounded-[max(var(--lq-small-radius),calc(var(--lg-radius)-4px))] [&>[data-slot=toggle]]:border-transparent [&>[data-slot=toggle]:not([data-pressed])]:bg-transparent [&>[data-slot=toggle]:not([data-pressed])]:[box-shadow:none] [&>[data-slot=toggle]:not([data-pressed]):not([data-disabled]):hover]:[box-shadow:none] [&>[data-slot=toggle]:not([data-pressed]):not([data-disabled]):hover]:bg-[var(--lq-soft)] [&>[data-slot=toggle][data-pressed]]:bg-[var(--lg-accent)] [&>[data-slot=toggle][data-pressed]]:text-[var(--lg-accent-foreground)] [&>[data-slot=toggle][data-pressed]]:[box-shadow:0_1px_2px_var(--lq-edge-shadow)] [&>[data-slot=toggle][data-pressed]:focus-visible]:outline-[color:var(--lg-accent-foreground)] [&>[data-slot=toggle][data-disabled]]:[box-shadow:none]",
        className,
      )}
      {...props}
    />
  );
}
const ToggleGroupItem = Toggle;
export { ToggleGroup, ToggleGroupItem };
