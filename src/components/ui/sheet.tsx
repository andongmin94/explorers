import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { XIcon } from "lucide-react";

import { Dialog, DialogClose, DialogContent } from "@/components/liquid-glass/dialog.tsx";
import { Button } from "@/components/ui/button.tsx";
import { cn } from "@/lib/cn.ts";

/**
 * A sheet: the Liquid Glass UI dialog (centred, over the library's dim) for
 * predictions, comparisons and the input editors. Modal: focus is trapped,
 * Escape and the close key close it, focus returns to what opened it.
 * Use <SheetHead>, <SheetBody>, <SheetFoot> inside.
 */
export function Sheet(props: React.ComponentProps<typeof Dialog>) {
  return <Dialog {...props} />;
}

export function SheetContent({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof DialogContent>, "className" | "showCloseButton"> & {
  className?: string;
}) {
  return (
    <DialogContent
      showCloseButton={false}
      // Base UI makes the page behind inert but does not say so: say it.
      aria-modal="true"
      className={cn(
        "flex max-h-[calc(100dvh-40px)] w-[min(720px,calc(100vw-24px))] max-w-none flex-col gap-0 overflow-hidden p-0",
        "font-sans text-control leading-[1.45]",
        className,
      )}
      {...props}
    >
      {children}
    </DialogContent>
  );
}

/** Head: a label on the left, the close key on the right. */
export function SheetHead({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex items-center gap-2.5 pt-[18px] pr-[18px] pb-[2px] pl-6", className)}
      {...props}
    >
      <div className="min-w-0 flex-auto">{children}</div>
      <DialogClose
        data-action="close-dialog"
        aria-label="닫기"
        render={<Button variant="filled" size="icon-sm" />}
      >
        <XIcon aria-hidden="true" />
      </DialogClose>
    </div>
  );
}

export function SheetBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div className={cn("min-h-0 overflow-y-auto px-6 pt-1.5 pb-[22px]", className)} {...props} />
  );
}

/** Actions bottom-right, no rule above them. */
export function SheetFoot({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex flex-wrap items-center justify-end gap-2.5 pr-5 pb-5 pl-6", className)}
      {...props}
    />
  );
}

/** A section of a sheet body: hairline-separated, never a box. */
export function SheetSection({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "[&+&]:mt-3.5 [&+&]:border-t [&+&]:border-separator-soft [&+&]:pt-3",
        className,
      )}
      {...props}
    />
  );
}

/** The sheet's title: the dialog primitive's, so it keeps our <Title> type. */
export const SheetTitle = DialogPrimitive.Title;
export const SheetClose = DialogClose;
