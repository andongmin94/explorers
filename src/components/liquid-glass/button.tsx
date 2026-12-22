"use client";

import * as React from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { Button as GlassButton, Spinner } from "glisse";
import { cn, mergeClassName } from "@/components/liquid-glass/component-utils.ts";
import { tactilePress } from "@/components/liquid-glass/tactile-press.ts";
import "@/components/liquid-glass/control-state.css";

const variants = [
  "default",
  "primary",
  "secondary",
  "soft",
  "neutral",
  "outline",
  "ghost",
  "destructive",
  "link",
  "noShadow",
  "reverse",
] as const;
const sizes = ["default", "xs", "sm", "lg", "icon", "icon-xs", "icon-sm", "icon-lg"] as const;

export type ButtonVariant = (typeof variants)[number];
export type ButtonSize = (typeof sizes)[number];

export interface ButtonProps extends React.ComponentPropsWithRef<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  render?: ButtonPrimitive.Props["render"];
  nativeButton?: ButtonPrimitive.Props["nativeButton"];
  loading?: boolean;
  loadingLabel?: React.ReactNode;
  complete?: boolean;
  completeLabel?: React.ReactNode;
}

function buttonVariants({
  variant = "default",
  size = "default",
  className,
}: Pick<ButtonProps, "variant" | "size" | "className"> = {}) {
  return cn("lq-button", `lq-button-${variant}`, `lq-button-size-${size}`, className);
}

// Glisse's button measures its width (a forced layout) whenever its children
// are a new element, which JSX is on every render. So it gets one that is new
// only when the words change, and the content reaches that one by context.
const Content = React.createContext<React.ReactNode>(null);
function HeldContent() {
  return React.useContext(Content);
}
const wordsIn = (node: React.ReactNode): string => {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(wordsIn).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(node))
    return wordsIn(node.props.children);
  return "";
};

function Button({
  ref,
  variant = "default",
  size = "default",
  loading = false,
  complete = false,
  loadingLabel,
  completeLabel,
  children,
  className,
  render,
  nativeButton,
  onClick,
  onClickCapture,
  disabled,
  "aria-disabled": ariaDisabled,
  ...props
}: ButtonProps) {
  const stage = loading ? "loading" : complete && completeLabel !== undefined ? "complete" : "idle";
  const isDisabled = disabled || loading || ariaDisabled === true || ariaDisabled === "true";
  const content = (
    <span className="lq-button-grid">
      <span
        className="lq-button-state"
        data-current={stage === "idle" ? "" : undefined}
        aria-hidden={stage !== "idle"}
      >
        {children}
      </span>
      <span
        className="lq-button-state"
        data-current={stage === "loading" ? "" : undefined}
        aria-hidden={stage !== "loading"}
      >
        <span className="lq-button-spinner" aria-hidden>
          {loading && <Spinner aria-hidden size="sm" />}
        </span>
        {loadingLabel ??
          (typeof children === "string" || typeof children === "number" ? (
            children
          ) : (
            <span className="sr-only">Loading</span>
          ))}
      </span>
      {completeLabel !== undefined && (
        <span
          className="lq-button-state"
          data-current={stage === "complete" ? "" : undefined}
          aria-hidden={stage !== "complete"}
        >
          {completeLabel}
        </span>
      )}
    </span>
  );
  const words = `${stage}|${size}|${wordsIn(children)}`;
  // oxlint-disable-next-line react-hooks/exhaustive-deps -- a new element per wording, on purpose
  const held = React.useMemo(() => <HeldContent />, [words]);
  const buttonProps = {
    "data-lq": "",
    "data-slot": "button",
    "data-size": size,
    "data-ui-variant": variant,
    ...props,
    "aria-busy": loading || undefined,
    "aria-disabled": loading || ariaDisabled || undefined,
    className: buttonVariants({ variant, size, className }),
    disabled,
    onClickCapture: (event: React.MouseEvent<HTMLButtonElement>) => {
      if (isDisabled) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      onClickCapture?.(event);
    },
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
      if (isDisabled) {
        event.preventDefault();
        return;
      }
      onClick?.(event);
    },
    ref,
  };
  // The rendered element's capture handler runs before Button's own handler.
  const renderedButton =
    isDisabled &&
    React.isValidElement<Pick<ButtonProps, "onClickCapture">>(render) &&
    render.props.onClickCapture
      ? React.cloneElement(render, { onClickCapture: buttonProps.onClickCapture })
      : render;
  return render ? (
    <ButtonPrimitive
      {...buttonProps}
      {...tactilePress(props)}
      render={renderedButton}
      nativeButton={nativeButton}
      className={mergeClassName("lq-button", buttonProps.className)}
    >
      {content}
    </ButtonPrimitive>
  ) : (
    <Content.Provider value={content}>
      <GlassButton variant={variant === "primary" ? "filled" : "glass"} {...buttonProps}>
        {held}
      </GlassButton>
    </Content.Provider>
  );
}

export { Button, buttonVariants };
