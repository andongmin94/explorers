import { cn, type ClassValue } from "@/lib/cn.ts";

export { cn };
export type { ClassValue };

export function mergeClassName<State>(
  baseClassName: string,
  className: string | ((state: State) => string | undefined) | undefined,
) {
  return typeof className === "function"
    ? (state: State) => cn(baseClassName, className(state))
    : cn(baseClassName, className);
}

import "@/components/liquid-glass/glass.css";
import "@/components/liquid-glass/component-materials.css";
