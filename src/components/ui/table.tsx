import { Table as GlassTable, TableCell, TableHead } from "@/components/liquid-glass/table.tsx";
import { cn } from "@/lib/cn.ts";

/*
 * Table on the Liquid Glass UI table parts: a 28px column header (12
 * semibold secondary), alternating rows, the current row
 * (aria-current="true") in the grey selection with rounded ends. Rows with
 * data-time or data-clickable get a pointer. The library's scroll container
 * is laid out as `contents`: our tables never scroll sideways, and the
 * sticky header keeps its scroller. Pair with useRowWindow (src/lib/fit.ts)
 * so the body shows only the rows that fit.
 */

export function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <GlassTable
      containerProps={{ className: "contents" }}
      className={cn(
        "w-full border-separate border-spacing-0 bg-transparent p-0 font-sans text-control leading-[inherit] text-label tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

export function Th({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <TableHead
      className={cn(
        "sticky top-0 z-[2] h-7 border-b border-separator-soft px-2.5 pt-[5px] pb-1 text-left align-baseline whitespace-nowrap",
        "[background:linear-gradient(var(--group),var(--group)),var(--window)] font-sans text-caption font-semibold text-label-2",
        "console-short:h-[26px] console-short:pt-1 console-short:pb-[3px]",
        className,
      )}
      {...props}
    />
  );
}

/** Body rows: alternating fill, hover, the current row in the grey selection. */
export const rowClass = cn(
  "even:[&>td]:bg-fill-4 hover:[&>td]:bg-fill-3 data-time:cursor-pointer data-clickable:cursor-pointer",
  "aria-[current=true]:[&>td]:bg-sel-strong aria-[current=true]:[&>td]:font-semibold",
  "aria-[current=true]:[&>td:first-child]:rounded-l-small aria-[current=true]:[&>td:last-child]:rounded-r-small",
);

export function Td({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <TableCell
      className={cn(
        "relative border-b-0 px-2.5 py-[5px] align-top text-inherit keep-all console-short:py-1",
        className,
      )}
      {...props}
    />
  );
}
