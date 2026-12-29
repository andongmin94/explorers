// The explorers' playback keys (Space, ←/→, R, protocol's V and Esc): one key
// listener for the page, paused while a modal sheet (a Liquid Glass UI dialog,
// aria-modal) is open, never run while typing in a field or when a press
// already handled the key (a tab's or a slider's arrows, a menu's Escape).
import { useEffect, useRef } from "react";

/* ---------- Registry ---------- */

export interface ShortcutOptions {
  /** Checked on each press; the shortcut is skipped while it returns false. */
  when?: () => boolean;
  /** Run again while the key is held (default false: once per press). */
  repeat?: boolean;
  /** Run while focus is in a text field too (default false). */
  allowInInput?: boolean;
  description?: string;
}

interface Entry extends ShortcutOptions {
  key: string;
  shift: boolean;
  run: () => void;
}

const entries: Entry[] = [];

/** "ArrowRight" → "arrowright", " " → "space", "R" → "r". */
const keyName = (key: string) => (key === " " ? "space" : key.toLowerCase());

const typing = (el: EventTarget | null) =>
  el instanceof HTMLElement &&
  (el.isContentEditable ||
    el.matches(
      "input:not([type=button],[type=checkbox],[type=radio],[type=range]),textarea,select",
    ));

function onKey(event: KeyboardEvent) {
  if (event.defaultPrevented || event.isComposing) return;
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const key = keyName(event.key);
  // The newest registration wins (a drawer's Escape over the page's).
  for (let i = entries.length - 1; i >= 0; i--) {
    const entry = entries[i];
    if (entry.key !== key || entry.shift !== event.shiftKey) continue;
    if (event.repeat && !entry.repeat) continue;
    if (!entry.allowInInput && typing(event.target)) continue;
    if (entry.when && !entry.when()) continue;
    event.preventDefault();
    entry.run();
    return;
  }
}

/**
 * Register one shortcut, like "arrowright" or "shift+r" (no other modifiers).
 * Returns the function that removes it.
 */
export function registerShortcut(keys: string, run: () => void, options: ShortcutOptions = {}) {
  const parts = keys.toLowerCase().split("+");
  const entry: Entry = { ...options, key: parts.at(-1)!, shift: parts.includes("shift"), run };
  if (!entries.length) window.addEventListener("keydown", onKey);
  entries.push(entry);
  return () => {
    const at = entries.indexOf(entry);
    if (at >= 0) entries.splice(at, 1);
    if (!entries.length) window.removeEventListener("keydown", onKey);
  };
}

/** One shortcut while mounted (`null` keys: none); the latest `run` is used. */
export function useShortcut(
  keys: string | null,
  run: () => void,
  options: Omit<ShortcutOptions, "when"> = {},
) {
  const latest = useRef(run);
  useEffect(() => {
    latest.current = run;
  });
  const { repeat, allowInInput, description } = options;
  useEffect(
    () =>
      keys === null
        ? undefined
        : registerShortcut(keys, () => latest.current(), { repeat, allowInInput, description }),
    [keys, repeat, allowInInput, description],
  );
}

/* ---------- Explorer bindings ---------- */

/** Focus on one of these keeps its own keys: Space presses a button, not play. */
export const CONTROLS = "input,select,textarea,button,a,summary,[role='button']";

export interface KeyBinding {
  /** Keys, like "arrowright". Shift with the same key runs it too. */
  keys: string;
  run: () => void;
  /** Repeat by default, except for the play/pause toggle. */
  repeat?: boolean;
  description?: string;
}

/**
 * Registers the bindings while the component is mounted. They run only while
 * `enabled` is (or returns) true and focus is not on an element matching `ignore`.
 * The latest `run`s and `enabled` are read on each press.
 */
export function useExplorerShortcuts(
  bindings: KeyBinding[],
  {
    enabled = true,
    ignore = CONTROLS,
  }: { enabled?: boolean | (() => boolean); ignore?: string } = {},
) {
  const latest = useRef({ bindings, enabled, ignore });
  useEffect(() => {
    latest.current = { bindings, enabled, ignore };
  });
  const signature = bindings
    .map((b) => `${b.keys}:${b.repeat ?? ""}:${b.description ?? ""}`)
    .join("|");
  useEffect(() => {
    const when = () => {
      const { enabled, ignore } = latest.current;
      const on = typeof enabled === "function" ? enabled() : enabled;
      return (
        on &&
        !document.activeElement?.closest(ignore) &&
        !document.querySelector('[data-rail-open], [role="dialog"][aria-modal="true"]')
      );
    };
    const offs = latest.current.bindings.flatMap((binding, i) => {
      const run = () => latest.current.bindings[i]?.run();
      const options = {
        when,
        repeat: binding.repeat ?? binding.keys !== "space",
        description: binding.description,
      };
      return [
        registerShortcut(binding.keys, run, options),
        registerShortcut(`shift+${binding.keys}`, run, { ...options, description: undefined }),
      ];
    });
    return () => offs.forEach((off) => off());
  }, [signature]);
}
