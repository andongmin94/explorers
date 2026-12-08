"use client";

import { useGlassPortal } from "@/components/liquid-glass/glass-theme.tsx";
import { useDirection } from "@base-ui/react/direction-provider";
import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";

import { cn, mergeClassName } from "@/components/liquid-glass/component-utils.ts";
import "@/components/liquid-glass/modal-materials.css";

const DialogModalContext = React.createContext<DialogPrimitive.Root.Props["modal"]>(true);

function Dialog<Payload = unknown>({
  modal = true,
  ...props
}: DialogPrimitive.Root.Props<Payload>) {
  return (
    <DialogModalContext.Provider value={modal}>
      <DialogPrimitive.Root data-lq="" data-slot="dialog" modal={modal} {...props} />
    </DialogModalContext.Provider>
  );
}

function DialogTrigger<Payload>(props: DialogPrimitive.Trigger.Props<Payload>) {
  return <DialogPrimitive.Trigger data-lq="" data-slot="dialog-trigger" {...props} />;
}

function DialogPortal(props: DialogPrimitive.Portal.Props) {
  return (
    <DialogPrimitive.Portal
      container={useGlassPortal()}
      data-lq=""
      data-slot="dialog-portal"
      {...props}
    />
  );
}

function DialogClose(props: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-lq="" data-slot="dialog-close" {...props} />;
}

function DialogOverlay({ className, ...props }: DialogPrimitive.Backdrop.Props) {
  const modal = React.useContext(DialogModalContext);
  if (modal !== true) return null;
  return (
    <DialogPrimitive.Backdrop
      data-lq=""
      data-slot="dialog-overlay"
      className={mergeClassName<DialogPrimitive.Backdrop.State>(
        "fixed inset-0 isolate z-50 bg-[var(--lq-overlay)] backdrop-blur-sm transition-opacity duration-[var(--lq-duration)] motion-reduce:transition-none data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
        className,
      )}
      {...props}
    />
  );
}

interface DialogContentProps extends DialogPrimitive.Popup.Props {
  overlayClassName?: DialogPrimitive.Backdrop.Props["className"];
  showCloseButton?: boolean;
  closeLabel?: string;
}

function DialogContent({
  className,
  children,
  overlayClassName,
  showCloseButton = true,
  closeLabel = "Close",
  ...props
}: DialogContentProps) {
  const direction = useDirection();
  return (
    <DialogPortal>
      <DialogOverlay className={overlayClassName} />
      <DialogPrimitive.Popup
        dir={direction}
        data-lq=""
        data-slot="dialog-content"
        data-close-button={showCloseButton || undefined}
        className={mergeClassName<DialogPrimitive.Popup.State>(
          "fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain -translate-x-1/2 -translate-y-1/2 gap-5 rounded-[var(--lq-panel-radius)] border border-[color:var(--lg-border)] bg-[var(--lg-surface)] p-6 [&[data-close-button]>[data-slot=dialog-header]]:pe-12 text-[var(--lg-foreground)] outline-hidden transition-[opacity,scale] duration-[var(--lq-duration)] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 motion-safe:data-[starting-style]:scale-[.975] motion-safe:data-[ending-style]:scale-[.975]",
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-lq=""
            data-slot="dialog-close"
            className="absolute top-3 end-3 grid size-10 place-items-center rounded-[var(--lg-radius)] border border-transparent bg-[var(--lg-surface)] text-lg leading-none text-[var(--lg-muted)] shadow-[var(--lq-control-shadow)] outline-hidden transition-[color,box-shadow,transform] duration-[var(--lq-duration)] motion-reduce:transition-none hover:text-[var(--lg-accent)] focus-visible:ring-2 focus-visible:ring-[var(--lg-focus)] active:translate-y-px active:shadow-[var(--lq-inset-shadow)] disabled:pointer-events-none"
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d="m6 6 12 12M6 18 18 6" />
            </svg>
            <span className="sr-only">{closeLabel}</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-lq=""
      data-slot="dialog-header"
      className={cn("flex min-w-0 flex-col gap-2 text-start", className)}
      {...props}
    />
  );
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-lq=""
      data-slot="dialog-footer"
      className={cn(
        "flex min-w-0 flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:justify-end [&>button]:min-h-10 [&>button[data-size=sm]]:min-h-8 [&>button[data-size=sm]]:py-1 [&>button[data-size=lg]]:min-h-12 [&>button[data-size=icon]]:py-0 [&>button]:h-auto [&>button]:max-w-full [&>button]:whitespace-normal [&>button]:[overflow-wrap:anywhere] [&>button]:py-2",
        className,
      )}
      {...props}
    />
  );
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-lq=""
      data-slot="dialog-title"
      className={mergeClassName<DialogPrimitive.Title.State>(
        "min-w-0 text-lg leading-snug font-semibold tracking-tight [overflow-wrap:anywhere]",
        className,
      )}
      {...props}
    />
  );
}

function DialogDescription({ className, ...props }: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-lq=""
      data-slot="dialog-description"
      className={mergeClassName<DialogPrimitive.Description.State>(
        "min-w-0 text-sm leading-relaxed text-[var(--lg-muted)] [overflow-wrap:anywhere]",
        className,
      )}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};
