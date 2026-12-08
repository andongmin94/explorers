"use client";

import { Glass } from "glisse";
import { Toolbar as Primitive } from "@base-ui/react/toolbar";
import { mergeClassName } from "@/components/liquid-glass/component-utils.ts";
import "@/components/liquid-glass/glass-overlay.css";
import { tactilePress } from "@/components/liquid-glass/tactile-press.ts";

function Toolbar({ className, ...props }: Primitive.Root.Props) {
  return (
    <Primitive.Root
      data-lq=""
      render={<Glass />}
      data-slot="toolbar"
      className={mergeClassName<Primitive.Root.State>(
        "flex w-fit max-w-full flex-wrap items-center gap-2 rounded-[var(--lq-panel-radius)] border p-1.5 data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    />
  );
}
function ToolbarGroup({ className, ...props }: Primitive.Group.Props) {
  return (
    <Primitive.Group
      data-lq=""
      data-slot="toolbar-group"
      className={mergeClassName<Primitive.Group.State>(
        "flex items-center gap-1 data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    />
  );
}
function ToolbarButton({ className, ...props }: Primitive.Button.Props) {
  return (
    <Primitive.Button
      data-lq=""
      data-slot="toolbar-button"
      className={mergeClassName<Primitive.Button.State>(
        "inline-flex h-9 min-w-9 items-center justify-center gap-2 rounded-[var(--lg-radius)] border border-transparent px-3 text-sm font-medium text-[var(--lg-foreground)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--lg-focus)] data-disabled:pointer-events-none data-disabled:opacity-40",
        className,
      )}
      {...props}
      {...tactilePress(props)}
    />
  );
}
function ToolbarSeparator({ className, ...props }: Primitive.Separator.Props) {
  return (
    <Primitive.Separator
      data-lq=""
      data-slot="toolbar-separator"
      className={mergeClassName<Primitive.Separator.State>(
        "mx-1 h-5 w-px shrink-0 bg-[var(--lg-border)] data-[orientation=horizontal]:my-1 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full",
        className,
      )}
      {...props}
    />
  );
}
function ToolbarLink({ className, ...props }: Primitive.Link.Props) {
  return (
    <Primitive.Link
      data-lq=""
      data-slot="toolbar-link"
      className={mergeClassName<Primitive.Link.State>(
        "rounded-[var(--lg-radius)] px-3 py-2 text-sm font-medium text-[var(--lg-foreground)] underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-[var(--lg-focus)]",
        className,
      )}
      {...props}
      {...tactilePress(props)}
    />
  );
}
export { Toolbar, ToolbarGroup, ToolbarButton, ToolbarSeparator, ToolbarLink };
