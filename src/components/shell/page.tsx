// The window: one explorer page. Holds the lesson-drawer state the toolbar's
// "레슨" key and the rail share, and closes the drawer on Escape or when the
// window grows past the drawer breakpoint.
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { GlassTheme } from "@/components/liquid-glass/glass-theme.tsx";
import { cn } from "@/lib/cn.ts";
import { useShortcut } from "@/lib/shortcuts.ts";
import { useThemeValue } from "@/lib/theme.ts";
import { watchUnderstudies } from "@/lib/understudy.ts";
import { PHONE, useMediaQuery } from "@/lib/use-media-query.ts";

interface RailState {
  open: boolean;
  /** True below 1280px, where the rail is a drawer. */
  drawer: boolean;
  setOpen: (open: boolean, returnFocus?: boolean) => void;
}

const RailContext = createContext<RailState | null>(null);
const RailButtonContext = createContext<React.RefObject<HTMLButtonElement | null> | null>(null);

/** The toolbar's "레슨" key: the rail returns focus to it when the drawer closes. */
export function useRailButton() {
  const ref = useContext(RailButtonContext);
  if (!ref) throw new Error("useRailButton() needs <ExplorerPage>");
  return ref;
}

export function useRail(): RailState {
  const rail = useContext(RailContext);
  if (!rail) throw new Error("useRail() needs <ExplorerPage>");
  return rail;
}

export const DRAWER_QUERY = "(max-width: 1279px)";

// The wallpaper wash behind the scene (backdrop-wash in app.css) is on by
// default so the glass has colour to pick up; ?backdrop=0 turns it off.
// Read once, before the first paint.
if (
  typeof window !== "undefined" &&
  new URLSearchParams(window.location.search).get("backdrop") !== "0"
)
  document.documentElement.dataset.backdrop = "on";

/**
 * The page: toolbar, console, footer and sheets go inside. It is the Liquid
 * Glass UI theme scope (tokens: .explorer-glass in app.css); its mode follows
 * the app's light/dark toggle (<html data-theme>).
 */
export function ExplorerPage({ className, children }: { className?: string; children: ReactNode }) {
  const theme = useThemeValue();
  const drawer = useMediaQuery(DRAWER_QUERY);
  const [open, setOpenState] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const setOpen = useCallback((next: boolean, returnFocus = !matchMedia(PHONE).matches) => {
    setOpenState(next && window.matchMedia(DRAWER_QUERY).matches);
    if (!next && returnFocus) button.current?.focus({ preventScroll: true });
  }, []);

  // glisse press warm-up copies must not answer to the app's data-* hooks.
  useEffect(() => watchUnderstudies(), []);

  // The drawer closes when the window crosses the breakpoint either way.
  useEffect(() => {
    const list = window.matchMedia(DRAWER_QUERY);
    const close = () => {
      const inRail = document.activeElement?.closest("#lessons");
      setOpen(false, list.matches && !matchMedia(PHONE).matches && !!inRail);
    };
    list.addEventListener("change", close);
    return () => list.removeEventListener("change", close);
  }, [setOpen]);

  // Both lesson drawers cover controls that would otherwise still take Tab.
  useEffect(() => {
    if (!open || matchMedia(PHONE).matches) return;
    const list = document.getElementById("lessons")!;
    const keepFocus = (event: KeyboardEvent) => {
      if (
        event.key !== "Tab" ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey
      )
        return;
      const keys = [
        ...list.querySelectorAll<HTMLElement>("button:enabled, a[href], [tabindex]"),
      ].filter((el) => el.tabIndex >= 0 && !el.closest("[inert]") && el.getClientRects().length);
      const first = keys[0];
      const last = keys.at(-1);
      const current = document.activeElement;
      if (!list.contains(current) || current === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    };
    document.addEventListener("keydown", keepFocus);
    return () => document.removeEventListener("keydown", keepFocus);
  }, [open]);

  // Escape closes the open drawer first: registered on opening, it is the
  // newest Escape shortcut, so it wins over an explorer's own (protocol's).
  useShortcut(open ? "escape" : null, () => setOpen(false, true), {
    allowInInput: true,
    description: "레슨 목록 닫기",
  });

  const expanded = open && drawer;
  const rail = useMemo(() => ({ open: expanded, drawer, setOpen }), [expanded, drawer, setOpen]);
  return (
    <RailButtonContext.Provider value={button}>
      <RailContext.Provider value={rail}>
        <GlassTheme mode={theme} className="explorer-glass">
          <div
            data-rail-open={expanded || undefined}
            className={cn(
              "explorer-page backdrop-wash bg-window font-sans text-label [font-synthesis-weight:none]",
              className,
            )}
          >
            {children}
            <div
              aria-hidden="true"
              onClick={() => setOpen(false)}
              className={cn(
                "fixed inset-0 z-[55] bg-black/16 opacity-0 transition-opacity duration-250 motion-reduce:transition-none rail-column:hidden",
                expanded ? "pointer-events-auto opacity-100" : "pointer-events-none",
              )}
            />
          </div>
        </GlassTheme>
      </RailContext.Provider>
    </RailButtonContext.Provider>
  );
}
