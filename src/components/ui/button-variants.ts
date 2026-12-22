import type { ButtonSize, ButtonVariant } from "@/components/liquid-glass/button.tsx";
import { cn } from "@/lib/cn.ts";

/**
 * Our button variants and sizes on the Liquid Glass UI button.
 * - glass: the library's glass button, for chrome (toolbar, over the scene).
 * - filled: its soft (secondary) button, for content (side, records, sheets).
 * - plain: its ghost button, a borderless item inside a <ButtonGroup>.
 * - primary: its primary button (accent fill): only where one default action
 *   exists (a sheet's confirm, 학습 시작 before a lesson runs). Never for
 *   selection or the rest of the transport.
 * `aria-pressed="true"` latches a key with the library's selected fill.
 * Sizes keep the app's heights: 28 (default), 24 (sm), 36 (toolbar), 42 on
 * phones; the library reads them from --lq-button-size / -pad / -font.
 */
export type ButtonVariants = {
  variant?: "glass" | "filled" | "plain" | "primary" | null;
  size?: "default" | "sm" | "toolbar" | "icon" | "icon-sm" | "icon-toolbar" | null;
};

const VARIANT: Record<NonNullable<ButtonVariants["variant"]>, ButtonVariant> = {
  glass: "default",
  filled: "secondary",
  plain: "ghost",
  primary: "primary",
};

const SIZE: Record<NonNullable<ButtonVariants["size"]>, ButtonSize> = {
  default: "xs",
  sm: "xs",
  toolbar: "sm",
  icon: "icon-xs",
  "icon-sm": "icon-xs",
  "icon-toolbar": "icon-sm",
};

const SIZE_CLASS: Record<NonNullable<ButtonVariants["size"]>, string> = {
  default: "[--lq-button-size:28px] [--lq-button-pad:12px]",
  sm: "[--lq-button-size:24px] [--lq-button-pad:10px] [--lq-button-icon:14px]",
  toolbar: "[--lq-button-size:36px] [--lq-button-pad:14px]",
  icon: "[--lq-button-size:28px] [--lq-button-pad:0px]",
  "icon-sm": "[--lq-button-size:24px] [--lq-button-pad:0px] [--lq-button-icon:14px]",
  "icon-toolbar": "[--lq-button-size:36px] [--lq-button-pad:0px]",
};

/** The library's variant and size for ours, plus the classes that set our metrics. */
export function buttonVariants({ variant, size }: ButtonVariants = {}) {
  const v = variant ?? "glass";
  const s = size ?? "default";
  return {
    variant: VARIANT[v],
    size: SIZE[s],
    className: cn(
      SIZE_CLASS[s],
      "[--lq-button-font:13px] gap-1.5 whitespace-nowrap keep-all no-underline",
      "phone:[--lq-button-size:42px]",
    ),
  };
}
