"use client";

import { Glass } from "glisse";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";

import { mergeClassName } from "@/components/liquid-glass/component-utils.ts";
import { tactilePress } from "@/components/liquid-glass/tactile-press.ts";

function Tabs({ className, orientation = "horizontal", ...props }: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-lq=""
      data-slot="tabs"
      orientation={orientation}
      className={mergeClassName<TabsPrimitive.Root.State>(
        "flex w-full min-w-0 flex-col gap-3 data-[orientation=vertical]:flex-row",
        className,
      )}
      {...props}
    />
  );
}

type TabsListProps = TabsPrimitive.List.Props & { variant?: "default" | "line" };

function TabsList({
  className,
  children,
  variant = "default",
  activateOnFocus = variant === "line",
  ...props
}: TabsListProps) {
  return (
    <TabsPrimitive.List
      data-lq=""
      data-slot="tabs-list"
      data-variant={variant}
      render={variant === "default" ? <Glass /> : undefined}
      activateOnFocus={activateOnFocus}
      className={mergeClassName<TabsPrimitive.List.State>(
        "relative isolate inline-flex min-h-11 min-w-0 shrink-0 max-w-full w-fit items-center justify-start overflow-x-auto scroll-px-1 gap-1 rounded-[var(--lg-radius)] border p-1.5 data-[orientation=vertical]:h-fit data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch data-[orientation=vertical]:max-w-[50%] [&[data-orientation=vertical]>[data-slot=tabs-trigger]]:flex-none",
        className,
      )}
      {...props}
    >
      {children}
      {variant === "default" && (
        <TabsPrimitive.Indicator data-lq="" data-slot="tabs-indicator" render={<Glass />} />
      )}
    </TabsPrimitive.List>
  );
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-lq=""
      data-slot="tabs-trigger"
      className={mergeClassName<TabsPrimitive.Tab.State>(
        "relative z-10 inline-flex min-h-8 max-w-full flex-[1_0_auto] leading-5 tracking-normal items-center justify-center gap-1.5 rounded-[var(--lq-small-radius)] border border-transparent px-4 py-1 text-center text-sm font-semibold whitespace-normal [overflow-wrap:anywhere] text-[var(--lg-muted)] outline-hidden transition-[background-color,color,box-shadow] duration-[var(--lq-duration)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-2px] focus-visible:outline-[color:var(--lg-focus)] hover:not-data-disabled:text-[var(--lg-foreground)] active:not-data-disabled:bg-[var(--lq-selected)] active:not-data-disabled:shadow-[var(--lq-inset-shadow)] data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[active]:text-[var(--lg-foreground)] [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...props}
      {...tactilePress(props, { spot: true })}
    />
  );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-lq=""
      data-slot="tabs-content"
      className={mergeClassName<TabsPrimitive.Panel.State>(
        "min-w-0 flex-1 rounded-[var(--lq-panel-radius)] bg-[var(--lg-surface)] p-3 text-[var(--lg-foreground)] outline-hidden focus-visible:ring-2 focus-visible:ring-[var(--lg-focus)]",
        className,
      )}
      {...props}
    />
  );
}

export { Tabs, TabsContent, TabsList, TabsTrigger };
export type { TabsListProps };
