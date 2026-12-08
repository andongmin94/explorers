import type { ChangeEvent, ChangeEventHandler, MouseEvent } from "react";

type CheckedActivation = { complete?: () => void };
const activations = new WeakMap<Event, CheckedActivation>();

export function prepareCheckedChange({ nativeEvent }: MouseEvent<HTMLInputElement>) {
  const path = nativeEvent.composedPath();
  const rootIndex = path.findIndex((target) => target === nativeEvent.currentTarget);
  const ancestors = rootIndex === -1 ? [] : path.slice(rootIndex);
  const outermost = ancestors.at(-1);
  const activation: CheckedActivation = {};
  activations.set(nativeEvent, activation);
  // Capture and bubble listeners can run on either side of a microtask checkpoint.
  const cleanup = setTimeout(finish, 0);

  function finish() {
    clearTimeout(cleanup);
    for (const ancestor of ancestors) ancestor.removeEventListener(nativeEvent.type, afterBubble);
    if (activations.get(nativeEvent) !== activation) return;
    activations.delete(nativeEvent);
    activation.complete?.();
  }

  function afterBubble(event: Event) {
    if (event === nativeEvent && (event.cancelBubble || event.currentTarget === outermost))
      finish();
  }

  // Listeners registered during capture run after the delegated React
  // listeners, including those of any outer roots.
  for (const ancestor of ancestors) ancestor.addEventListener(nativeEvent.type, afterBubble);
}

export function commitCheckedChange(
  event: ChangeEvent<HTMLInputElement>,
  onChange?: ChangeEventHandler<HTMLInputElement>,
  onCheckedChange?: (checked: boolean) => void,
) {
  const input = event.currentTarget;
  const nativeEvent = event.nativeEvent;
  const proposed = input.checked;
  if (!nativeEvent.defaultPrevented) onChange?.(event);
  const restoreChecked = () => {
    // Restore React's tracked value as well as the canceled browser value.
    input.checked = !proposed;
  };
  if (nativeEvent.defaultPrevented) {
    restoreChecked();
    return false;
  }

  const next = input.checked;
  const complete = () => {
    if (nativeEvent.defaultPrevented) restoreChecked();
    else onCheckedChange?.(next);
  };
  const activation = activations.get(nativeEvent);
  if (activation) activation.complete = complete;
  else queueMicrotask(complete);
  return true;
}
