/**
 * glisse warms a control up on its first press by appending an inert,
 * aria-hidden copy of it inside the control for a few frames (its
 * "understudy"). The copy drops id, role and the usual test ids, but keeps
 * every other data-* attribute, so `[data-action="play"]` would find the copy
 * too while it lives (longer on a busy machine). Strip the attributes this app
 * uses as hooks from any such copy the moment it is added, so app code and
 * tests only ever find the real control. The copy keeps its styling hooks
 * (data-slot, data-size, data-variant, …).
 */
const HOOKS = [
  "data-action",
  "data-answer",
  "data-tab",
  "data-seek",
  "data-algorithm",
  "data-mode",
  "data-custom",
  "data-preset",
  "data-policy",
  "data-pick",
  "data-choice",
  "data-compare",
  "data-process",
  "data-order",
  "data-number",
  "data-recall",
  "data-replay-mode",
  "data-resolution",
  "data-misconception",
  "data-conclusion",
  "data-role",
  "data-time",
  "data-original",
  "data-id",
  "data-lesson",
  "data-explorer",
  "data-value",
];

function strip(root: Element) {
  for (const el of [root, ...root.querySelectorAll("*")])
    for (const name of HOOKS) el.removeAttribute(name);
}

// The copy is a clone appended to its own control: same tag and classes as
// its parent. (A dialog glisse readies off-screen is inert and hidden too, but
// it is not a clone of its parent, and its hooks must stay.)
const isUnderstudy = (node: Node): node is HTMLElement =>
  node instanceof HTMLElement &&
  node.inert &&
  node.getAttribute("aria-hidden") === "true" &&
  node.parentElement?.tagName === node.tagName &&
  node.parentElement.className === node.className;

/** Start watching the document; returns a function that stops it. */
export function watchUnderstudies() {
  if (typeof MutationObserver === "undefined") return () => {};
  const observer = new MutationObserver((records) => {
    for (const record of records)
      for (const node of record.addedNodes) if (isUnderstudy(node)) strip(node);
  });
  observer.observe(document.body, { childList: true, subtree: true });
  return () => observer.disconnect();
}
