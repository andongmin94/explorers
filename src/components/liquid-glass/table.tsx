import * as React from "react";

import { cn } from "@/components/liquid-glass/component-utils.ts";

// Local covers hide the stationary edge cues when no more columns exist there.
// Native scrolling controls the effect; tables stay server-renderable.
const scrollEdges: React.CSSProperties = {
  backgroundImage:
    "linear-gradient(to right, var(--lg-surface) 30%, transparent), linear-gradient(to left, var(--lg-surface) 30%, transparent), linear-gradient(to right, var(--lg-border), transparent), linear-gradient(to left, var(--lg-border), transparent)",
  backgroundPosition: "left center, right center, left center, right center",
  backgroundSize: "40px 100%, 40px 100%, 12px 100%, 12px 100%",
  backgroundRepeat: "no-repeat",
  backgroundAttachment: "local, local, scroll, scroll",
};

function Table({
  className,
  containerProps,
  ...props
}: React.ComponentProps<"table"> & { containerProps?: React.ComponentProps<"div"> }) {
  return (
    <div
      {...containerProps}
      data-lq=""
      data-slot="table-container"
      style={{ ...scrollEdges, ...containerProps?.style }}
      className={cn(
        "relative w-full min-w-0 overflow-x-auto rounded-[var(--lq-panel-radius)] border border-[color:var(--lg-border)] bg-[var(--lg-surface)] [box-shadow:var(--lq-control-shadow)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-2px] focus-visible:outline-[color:var(--lg-focus)]",
        containerProps?.className,
      )}
    >
      <table
        data-lq=""
        data-slot="table"
        className={cn("w-full caption-bottom text-sm leading-5 tabular-nums", className)}
        {...props}
      />
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-lq=""
      data-slot="table-header"
      className={cn(
        "bg-[var(--lq-soft)] text-[var(--lg-foreground)] [&_tr]:border-b [&_tr]:border-[var(--lg-border)]",
        className,
      )}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-lq=""
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-lq=""
      data-slot="table-footer"
      className={cn(
        "border-t border-[var(--lg-border)] bg-[var(--lq-soft)] font-medium text-[var(--lg-foreground)] [&>tr]:last:border-b-0",
        className,
      )}
      {...props}
    />
  );
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-lq=""
      data-slot="table-row"
      className={cn(
        "border-b border-[var(--lg-border)] transition-[background-color,box-shadow] duration-[var(--lq-duration)] motion-reduce:transition-none hover:not-data-[state=selected]:bg-[var(--lq-soft)] data-[state=selected]:bg-[var(--lq-selected)]",
        className,
      )}
      {...props}
    />
  );
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-lq=""
      data-slot="table-head"
      className={cn(
        "h-11 px-4 text-start align-middle text-xs font-semibold whitespace-nowrap text-[var(--lg-muted)] [&:has([role=checkbox],input[type=checkbox]:not([role]))]:pe-0",
        className,
      )}
      {...props}
    />
  );
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-lq=""
      data-slot="table-cell"
      className={cn(
        "p-4 align-middle text-[var(--lg-foreground)] [&:has([role=checkbox],input[type=checkbox]:not([role]))]:pe-0 [&_[data-slot=badge]]:whitespace-nowrap",
        className,
      )}
      {...props}
    />
  );
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption
      data-lq=""
      data-slot="table-caption"
      className={cn(
        "caption-bottom px-4 py-3 text-start text-sm text-[var(--lg-muted)]",
        className,
      )}
      {...props}
    />
  );
}

export { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow };
