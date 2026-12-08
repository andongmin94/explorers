"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import { DirectionProvider, useDirection } from "@base-ui/react/direction-provider";
import { Glass } from "glisse";
import "@/components/liquid-glass/glass.css";

export type GlassMode = "light" | "dark" | "system";
export type GlassTokens = CSSProperties & { [key: `--lg-${string}`]: string | number };

interface GlassThemeProps extends Omit<ComponentProps<"div">, "style"> {
  mode?: GlassMode;
  style?: GlassTokens;
}

const PortalContext = createContext<HTMLDivElement | undefined>(undefined);
const themeMediaQueries = [
  "(prefers-color-scheme: dark)",
  "(prefers-reduced-motion: reduce)",
  "(prefers-reduced-transparency: reduce)",
  "(prefers-contrast: more)",
  "(forced-colors: active)",
];

/** Container for Base UI, Radix or custom portals inside a GlassTheme. */
export function useGlassPortal() {
  return useContext(PortalContext);
}

/**
 * Isolate theme tokens and preserve them on overlays mounted under document.body.
 * A token class on this container also applies to its portal host.
 */
export function GlassTheme({
  children,
  className,
  dir,
  mode = "system",
  ref,
  style,
  ...props
}: GlassThemeProps) {
  const source = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [portal, setPortal] = useState<HTMLDivElement | null>(null);
  const inheritedPortal = useGlassPortal();
  const inheritedDirection = useDirection();
  const [sourceDirection, setSourceDirection] = useState(inheritedDirection);
  const direction = dir === "rtl" || dir === "ltr" ? dir : sourceDirection;

  useImperativeHandle(ref, () => source.current!, []);
  useEffect(() => setMounted(true), []);

  const syncScope = useCallback(() => {
    const scope = source.current;
    const view = scope?.ownerDocument.defaultView;
    if (!scope || !view) return;
    const computed = view.getComputedStyle(scope);
    const nextDirection = computed.direction === "rtl" ? "rtl" : "ltr";
    setSourceDirection(nextDirection);
    if (!portal) return;

    // Resolve selectors and inherited variables before leaving their original DOM scope.
    const tokens = new Map<string, string>();
    for (const property of Array.from(computed)) {
      if (property.startsWith("--lg-")) tokens.set(property, computed.getPropertyValue(property));
    }
    const fontFamily = computed.fontFamily;
    for (const property of Array.from(portal.style)) {
      if (property.startsWith("--lg-") && !tokens.has(property))
        portal.style.removeProperty(property);
    }
    for (const [property, value] of tokens) {
      if (portal.style.getPropertyValue(property) !== value)
        portal.style.setProperty(property, value);
    }
    if (portal.style.getPropertyValue("--lq-source-font") !== fontFamily) {
      portal.style.setProperty("--lq-source-font", fontFamily);
      portal.style.fontFamily = "var(--lq-source-font)";
    }
  }, [portal]);

  useLayoutEffect(syncScope, [syncScope, className, dir, mode, style]);
  useEffect(() => {
    const scope = source.current;
    const view = scope?.ownerDocument.defaultView;
    if (!scope || !portal || !view) return;

    const observer = new MutationObserver(syncScope);
    for (let ancestor: HTMLElement | null = scope; ancestor; ancestor = ancestor.parentElement) {
      observer.observe(ancestor, {
        attributes: true,
        attributeFilter: [
          "class",
          "style",
          "dir",
          "data-theme",
          "data-lq-theme",
          "data-lq-preference",
        ],
      });
    }
    const media = themeMediaQueries.map((query) => view.matchMedia(query));
    media.forEach((query) => query.addEventListener("change", syncScope));
    view.addEventListener("resize", syncScope);
    return () => {
      observer.disconnect();
      media.forEach((query) => query.removeEventListener("change", syncScope));
      view.removeEventListener("resize", syncScope);
    };
  }, [portal, syncScope]);

  return (
    <DirectionProvider direction={direction}>
      <PortalContext.Provider value={portal ?? inheritedPortal}>
        <div
          {...props}
          ref={source}
          className={className}
          dir={dir}
          data-lq-theme={mode}
          style={style}
        >
          {children}
        </div>
        {mounted &&
          source.current &&
          createPortal(
            <div
              className={className}
              data-lq-portal=""
              data-lq-theme={mode}
              dir={direction}
              ref={setPortal}
            />,
            source.current.ownerDocument.body,
          )}
      </PortalContext.Provider>
    </DirectionProvider>
  );
}

export function GlassSurface({
  variant = "regular",
  className,
  ...props
}: ComponentProps<typeof Glass>) {
  // The regular Glisse preset hardcodes its blur on the element.
  return (
    <Glass
      {...props}
      variant={variant === "regular" ? undefined : variant}
      className={`lq-glass-surface ${className ?? ""}`}
      data-lq=""
    />
  );
}
