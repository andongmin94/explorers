import {
  Tabs as GlassTabs,
  TabsContent,
  TabsList as GlassTabsList,
  TabsTrigger,
} from "@/components/liquid-glass/tabs.tsx";
import { cn } from "@/lib/cn.ts";

/**
 * Tabs: the Liquid Glass UI tabs (a glass list with a sliding glass
 * indicator). Arrow keys move focus, Enter or Space selects (manual
 * activation); one tab stop.
 */
export function Tabs({
  className,
  ...props
}: Omit<React.ComponentProps<typeof GlassTabs>, "className"> & { className?: string }) {
  return <GlassTabs className={cn("contents", className)} {...props} />;
}

export function TabsList({
  className,
  ...props
}: Omit<React.ComponentProps<typeof GlassTabsList>, "className" | "variant"> & {
  className?: string;
}) {
  return (
    <GlassTabsList
      className={cn(
        "min-h-0 max-w-full gap-px p-0.5 [--lg-radius:15px] [scrollbar-width:none]",
        className,
      )}
      {...props}
    />
  );
}

export function TabsTab({
  className,
  ...props
}: Omit<React.ComponentProps<typeof TabsTrigger>, "className"> & { className?: string }) {
  return (
    <TabsTrigger
      className={cn(
        "min-h-6 flex-none gap-1.5 px-2.5 py-0 text-control leading-4 whitespace-nowrap keep-all",
        "phone:min-h-[34px]",
        className,
      )}
      {...props}
    />
  );
}

export function TabsPanel({
  className,
  ...props
}: Omit<React.ComponentProps<typeof TabsContent>, "className"> & { className?: string }) {
  return (
    <TabsContent
      className={cn(
        "[.side-panel_&]:reading-size flex-[0_1_auto] rounded-none bg-transparent p-0 text-inherit focus-visible:ring-0",
        className,
      )}
      {...props}
    />
  );
}
