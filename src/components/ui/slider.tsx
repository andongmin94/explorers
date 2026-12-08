import { Slider as GlassSlider } from "@/components/liquid-glass/slider.tsx";
import { cn } from "@/lib/cn.ts";

/**
 * Slider: the Liquid Glass UI slider (an accent fill in a recessed track, a
 * glass lens for the thumb that stays inside the track at both ends). Its
 * control keeps our 24px row (app.css).
 */
export function Slider({
  className,
  thumbLabel,
  thumbProps,
  ...props
}: Omit<
  React.ComponentProps<typeof GlassSlider<number>>,
  "className" | "thumbLabels" | "getAriaValueText"
> & {
  className?: string;
  /** Accessible name of the thumb (when no Slider label element names it). */
  thumbLabel?: string;
  /** What screen readers hear for the value, in place of the number. */
  thumbProps?: { "aria-valuetext"?: string };
}) {
  const valueText = thumbProps?.["aria-valuetext"];
  return (
    <GlassSlider<number>
      thumbLabels={thumbLabel === undefined ? undefined : [thumbLabel]}
      getAriaValueText={valueText === undefined ? undefined : () => valueText}
      className={cn("w-full data-[disabled]:opacity-40", className)}
      {...props}
    />
  );
}

/** The min/max labels under a slider (kit ticks). */
export function SliderTicks({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex justify-between px-[11px] font-sans text-caption text-label-2 tabular-nums",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
