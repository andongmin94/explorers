"use client";

import * as React from "react";
import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import { Glass } from "glisse";

import { mergeClassName } from "@/components/liquid-glass/component-utils.ts";
import "@/components/liquid-glass/slider.css";

type SliderProps<Value extends number | readonly number[] = number | readonly number[]> =
  SliderPrimitive.Root.Props<Value> & {
    /**
     * Accessible names applied to the thumb inputs in value order.
     * Provide one label for a single-value slider and one per thumb for a range.
     */
    thumbLabels?: readonly string[];
    /** Formats each thumb's value for assistive technology. */
    getAriaValueText?: SliderPrimitive.Thumb.Props["getAriaValueText"];
  };

function Slider<Value extends number | readonly number[]>({
  className,
  defaultValue,
  min = 0,
  max = 100,
  orientation = "horizontal",
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  thumbLabels,
  getAriaValueText,
  value,
  ...props
}: SliderProps<Value>) {
  const values = React.useMemo(
    () =>
      Array.isArray(value)
        ? value
        : typeof value === "number"
          ? [value]
          : Array.isArray(defaultValue)
            ? defaultValue
            : typeof defaultValue === "number"
              ? [defaultValue]
              : [min],
    [defaultValue, min, value],
  );

  return (
    <SliderPrimitive.Root
      data-lq=""
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      orientation={orientation}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      thumbAlignment="edge"
      className={mergeClassName<SliderPrimitive.Root.State>(
        "relative flex w-full touch-none items-center select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[orientation=vertical]:h-44 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Control
        data-lq=""
        data-slot="slider-control"
        className="relative flex grow touch-none items-center select-none data-[orientation=horizontal]:h-11 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-11 data-[orientation=vertical]:justify-center"
      >
        <SliderPrimitive.Track
          data-lq=""
          data-slot="slider-track"
          className="relative grow overflow-hidden rounded-[var(--lg-radius)] border border-[color:var(--lg-border)] bg-[var(--lg-surface)] [box-shadow:var(--lq-inset-shadow)] data-[orientation=horizontal]:h-2 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-2 data-[orientation=vertical]:grow-0"
        >
          <SliderPrimitive.Indicator
            data-lq=""
            data-slot="slider-range"
            className="rounded-[inherit] bg-[var(--lg-accent)] data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full"
          />
        </SliderPrimitive.Track>
        {values.map((_, index) => (
          <SliderPrimitive.Thumb
            aria-label={thumbLabels?.[index] ?? (values.length === 1 ? ariaLabel : undefined)}
            aria-labelledby={
              values.length === 1 && thumbLabels?.[index] === undefined ? ariaLabelledBy : undefined
            }
            getAriaValueText={getAriaValueText}
            data-lq=""
            data-slot="slider-thumb"
            key={index}
            index={index}
            className="lq-slider-thumb"
          >
            <Glass aria-hidden="true" className="lq-slider-lens" />
          </SliderPrimitive.Thumb>
        ))}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}

export { Slider };
