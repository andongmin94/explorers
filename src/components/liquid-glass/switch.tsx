"use client";

import * as React from "react";

import { cn } from "@/components/liquid-glass/component-utils.ts";
import {
  commitCheckedChange,
  prepareCheckedChange,
} from "@/components/liquid-glass/checked-change.ts";
import { tactilePress } from "@/components/liquid-glass/tactile-press.ts";
import "@/components/liquid-glass/switch.css";

interface SwitchProps extends Omit<React.ComponentProps<"input">, "onChange" | "size" | "type"> {
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  onCheckedChange?: (checked: boolean) => void;
}

type SwitchDrag = {
  pointer: number;
  x: number;
  y: number;
  travel: number;
  direction: number;
  scale: number;
  checked: boolean;
  dragging: boolean;
};

function progress(drag: SwitchDrag, x: number) {
  const position =
    Number(drag.checked) + ((x - drag.x) * drag.direction) / (drag.travel * drag.scale);
  return Math.min(1, Math.max(0, position));
}

function Switch({
  className,
  disabled,
  onChange,
  onCheckedChange,
  onClickCapture,
  readOnly,
  ...props
}: SwitchProps) {
  const gesture = React.useRef<SwitchDrag | null>(null);
  const dragRelease = React.useRef<{ x: number; y: number } | null>(null);
  const pointer = tactilePress<HTMLInputElement>({
    ...props,
    onPointerDown(event) {
      props.onPointerDown?.(event);
      const input = event.currentTarget;
      if (
        readOnly ||
        event.defaultPrevented ||
        !event.isPrimary ||
        event.button !== 0 ||
        input.matches(":disabled")
      )
        return;
      const track = input.parentElement!;
      const width = track.getBoundingClientRect().width;
      dragRelease.current = null;
      gesture.current = {
        pointer: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        checked: input.checked,
        dragging: false,
        travel: Number.parseFloat(getComputedStyle(track).getPropertyValue("--lq-switch-travel")),
        direction: track.matches(":dir(rtl)") ? -1 : 1,
        scale: width / track.offsetWidth,
      };
    },
    onPointerMove(event) {
      props.onPointerMove?.(event);
      const drag = gesture.current;
      if (event.defaultPrevented || !drag || drag.pointer !== event.pointerId) return;
      if (readOnly) return clearDrag(event);
      const input = event.currentTarget;
      const track = input.parentElement!;
      if (!drag.dragging) {
        const horizontal = Math.abs(event.clientX - drag.x);
        const vertical = Math.abs(event.clientY - drag.y);
        if (horizontal < 4 || horizontal < vertical) return;
        input.setPointerCapture(event.pointerId);
        drag.dragging = true;
        track.setAttribute("data-dragging", "");
      }
      const amount = progress(drag, event.clientX);
      track.style.setProperty("--lq-switch-offset", `${amount * drag.travel * drag.direction}px`);
      track.style.setProperty("--lq-switch-amount", `${amount * 100}%`);
    },
    onPointerUp(event) {
      props.onPointerUp?.(event);
      const drag = gesture.current;
      if (!drag || drag.pointer !== event.pointerId) return;
      const input = event.currentTarget;
      const next = progress(drag, event.clientX) > 0.5;
      clearDrag(event);
      if (!drag.dragging) return;
      // A drag may not emit a native click. Activate once, then discard any trailing pointer click.
      dragRelease.current = { x: event.clientX, y: event.clientY };
      if (!readOnly && !event.defaultPrevented && next !== input.checked) input.click();
    },
    onPointerCancel(event) {
      clearDrag(event);
      props.onPointerCancel?.(event);
    },
    onPointerLeave(event) {
      if (!gesture.current?.dragging) clearDrag(event);
      props.onPointerLeave?.(event);
    },
    onLostPointerCapture(event) {
      clearDrag(event);
      props.onLostPointerCapture?.(event);
    },
  });

  function clearDrag(event: React.PointerEvent<HTMLInputElement>) {
    if (gesture.current?.pointer !== event.pointerId) return;
    gesture.current = null;
    const track = event.currentTarget.parentElement!;
    track.removeAttribute("data-dragging");
    track.style.removeProperty("--lq-switch-offset");
    track.style.removeProperty("--lq-switch-amount");
  }

  return (
    <span data-lq="" data-slot="switch-root" className={cn("lq-switch", className)}>
      <input
        type="checkbox"
        role="switch"
        data-lq=""
        data-slot="switch"
        className="lq-switch-input"
        disabled={disabled}
        readOnly={readOnly}
        aria-readonly={readOnly || undefined}
        onChange={(event) => {
          if (!readOnly) commitCheckedChange(event, onChange, onCheckedChange);
        }}
        {...props}
        {...pointer}
        onClickCapture={(event) => {
          onClickCapture?.(event);
          const release = event.detail === 0 ? null : dragRelease.current;
          if (event.detail !== 0) dragRelease.current = null;
          const trailingClick =
            release &&
            Math.abs(event.clientX - release.x) < 2 &&
            Math.abs(event.clientY - release.y) < 2;
          if (readOnly || trailingClick) {
            event.preventDefault();
            event.stopPropagation();
            return;
          }
          prepareCheckedChange(event);
        }}
      />
      <span aria-hidden="true" data-lq="" data-slot="switch-track" className="lq-switch-track">
        <span data-lq="" data-slot="switch-thumb" className="lq-switch-thumb">
          <span className="lq-switch-lens" />
          <span className="lq-switch-face" />
        </span>
      </span>
    </span>
  );
}

export { Switch };
