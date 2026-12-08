import { createContext, useContext, useRef } from "react";

import { Toggle } from "@/components/liquid-glass/toggle.tsx";
import { ToggleGroup } from "@/components/liquid-glass/toggle-group.tsx";
import { cn } from "@/lib/cn.ts";

const Checked = createContext<string | null>(null);

/**
 * Segmented control on the Liquid Glass UI toggle group: a recessed well, the
 * checked segment filled with the accent. Exactly one segment is checked;
 * pressing the checked one again does nothing. It keeps radio semantics: a
 * radiogroup of radios, one tab stop (the checked segment), and the arrow
 * keys (the group's roving focus) check the segment they move to.
 */
export function SegmentedControl<T extends string>({
  value,
  onValueChange,
  className,
  children,
  onFocus,
  onPointerDown,
  ...props
}: Omit<
  React.ComponentProps<typeof ToggleGroup<T>>,
  "value" | "onValueChange" | "className" | "defaultValue" | "multiple"
> & {
  value: T | null;
  onValueChange: (value: T) => void;
  className?: string;
}) {
  const pointer = useRef(false);
  const segmentOf = (el: Element | null, group: HTMLElement) =>
    el instanceof HTMLElement && group.contains(el)
      ? el.closest<HTMLElement>("[data-value]")
      : null;
  return (
    <Checked.Provider value={value}>
      <ToggleGroup<T>
        role="radiogroup"
        value={value === null ? [] : [value]}
        onValueChange={(next) => {
          if (next.length) onValueChange(next[0]);
        }}
        className={cn(
          "relative inline-grid w-auto max-w-none auto-cols-fr grid-flow-col flex-nowrap gap-0.5 p-0.5 [--lg-radius:16px]",
          className,
        )}
        onPointerDown={(event) => {
          pointer.current = true;
          setTimeout(() => (pointer.current = false));
          onPointerDown?.(event);
        }}
        onFocus={(event) => {
          // Tabbing in lands on the checked segment, as in a radio group.
          const group = event.currentTarget;
          const checked = group.querySelector<HTMLElement>('[aria-checked="true"]');
          const from = event.relatedTarget;
          const inside = from instanceof Node && group.contains(from);
          if (!pointer.current && checked && event.target !== checked && !inside) checked.focus();
          // Arrowing to a segment (the group's roving focus) checks it.
          const segment = segmentOf(event.target, group);
          const next = segment?.dataset.value as T | undefined;
          if (!pointer.current && inside && next !== undefined && next !== value)
            if (!segment?.hasAttribute("data-disabled")) onValueChange(next);
          onFocus?.(event);
        }}
        {...props}
      >
        {children}
      </ToggleGroup>
    </Checked.Provider>
  );
}

/** One segment. */
export function Segment({
  className,
  value,
  ...props
}: Omit<React.ComponentProps<typeof Toggle>, "className" | "value" | "size"> & {
  className?: string;
  value: string;
}) {
  const checked = useContext(Checked) === value;
  return (
    <Toggle
      size="sm"
      value={value}
      data-value={value}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a pressable segment that reads as a radio
      role="radio"
      aria-checked={checked}
      aria-pressed={undefined}
      // The checked segment stays checked when pressed again.
      onPressedChange={(next, details) => {
        if (!next) details.cancel();
      }}
      className={cn(
        "min-h-[26px] min-w-0 gap-1.5 px-3 py-0 text-control leading-4 font-semibold whitespace-nowrap keep-all",
        className,
      )}
      {...props}
    />
  );
}
