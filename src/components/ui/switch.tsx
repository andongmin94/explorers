import { Switch as GlassSwitch } from "@/components/liquid-glass/switch.tsx";
import { cn } from "@/lib/cn.ts";

/**
 * Switch: the Liquid Glass UI switch (a native checkbox with role="switch",
 * a glass knob you can drag), its label to the right. The label element
 * names it; `className` and `title` go on the label, the rest on the input.
 */
export function Switch({
  className,
  title,
  children,
  ...props
}: Omit<React.ComponentProps<typeof GlassSwitch>, "className" | "children"> & {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <label
      title={title}
      className={cn(
        "relative inline-flex min-h-7 cursor-pointer items-center gap-2.5 text-left",
        "font-sans text-control font-medium text-label",
        "has-disabled:cursor-default has-disabled:opacity-60",
        className,
      )}
    >
      <GlassSwitch className="h-6! w-12! [--lq-switch-travel:14px]" {...props} />
      {children}
    </label>
  );
}
