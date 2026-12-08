import type { HTMLAttributes, PointerEvent } from "react";
import "@/components/liquid-glass/tactile-press.css";

type TouchHandlers<T extends HTMLElement> = Pick<
  HTMLAttributes<T>,
  | "onPointerDown"
  | "onPointerMove"
  | "onPointerUp"
  | "onPointerCancel"
  | "onPointerLeave"
  | "onLostPointerCapture"
>;

const pressed = "data-lq-touch-pressed";
const contact = "data-lq-contact";
const touchBounds = new WeakMap<HTMLElement, DOMRect>();

type TactileProps<T extends HTMLElement> = TouchHandlers<T> & { "data-lq-contact-surface"?: "" };

// Touch doesn't reliably match :active during a hold on a composite item.
export function tactilePress<T extends HTMLElement>(
  handlers: TouchHandlers<T>,
  { spot = false } = {},
): TactileProps<T> {
  function clear(event: PointerEvent<T>) {
    if (!event.isPrimary) return;
    const target = event.currentTarget;
    if (event.pointerType === "touch") {
      touchBounds.delete(target);
      target.removeAttribute(pressed);
    }
    if (spot) target.removeAttribute(contact);
  }

  return {
    "data-lq-contact-surface": spot ? "" : undefined,
    onPointerDown(event) {
      handlers.onPointerDown?.(event);
      const target = event.currentTarget;
      const touch = event.pointerType === "touch";
      if (
        (!touch && !spot) ||
        !event.isPrimary ||
        event.button !== 0 ||
        target.matches(
          ":disabled, [data-disabled]:not([data-disabled='false']), [aria-disabled='true']",
        )
      )
        return;

      const bounds = target.getBoundingClientRect();
      if (touch) {
        touchBounds.set(target, bounds);
        target.setAttribute(pressed, "");
      }
      if (spot && bounds.width > 0 && bounds.height > 0) {
        target.style.setProperty(
          "--lq-contact-x",
          `${((event.clientX - bounds.left) / bounds.width) * 100}%`,
        );
        target.style.setProperty(
          "--lq-contact-y",
          `${((event.clientY - bounds.top) / bounds.height) * 100}%`,
        );
        target.setAttribute(contact, "");
      }
    },
    onPointerMove(event) {
      handlers.onPointerMove?.(event);
      if (event.pointerType !== "touch" || !event.isPrimary) return;
      const bounds = touchBounds.get(event.currentTarget);
      if (!bounds) return;
      const { left, right, top, bottom } = bounds;
      if (
        event.clientX < left ||
        event.clientX > right ||
        event.clientY < top ||
        event.clientY > bottom
      )
        clear(event);
    },
    onPointerUp(event) {
      clear(event);
      handlers.onPointerUp?.(event);
    },
    onPointerCancel(event) {
      clear(event);
      handlers.onPointerCancel?.(event);
    },
    onPointerLeave(event) {
      clear(event);
      handlers.onPointerLeave?.(event);
    },
    onLostPointerCapture(event) {
      clear(event);
      handlers.onLostPointerCapture?.(event);
    },
  };
}
