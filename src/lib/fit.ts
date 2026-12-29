// No-scroll helpers (port of shared/fit.js). On a desktop console nothing
// scrolls: content that does not fit is split into pages you step through
// (PagerStore + <PagedList>, src/components/learning/pager.tsx), or a window
// of rows that follows the current one (useRowWindow). Both re-fit when their
// box changes size. The console grid's middle row is sized by useConsoleRows.
//
// These helpers set `hidden` on DOM children imperatively, exactly like the
// vanilla version. React never renders a `hidden` prop on those children, so
// the two never fight over the attribute.
import { useLayoutEffect, useState, useSyncExternalStore, type RefObject } from "react";
import { CONSOLE_QUERY } from "./use-media-query.ts";

/* ---------- Pages ---------- */

/** Page state shared by a <PagedList> and its <Pager> (which may sit elsewhere). */
export class PagerStore {
  page = 0;
  count = 1;
  /** Page index of every item key, filled by the list's layout. */
  keys = new Map<string, number>();
  /** Keep the requested item in view when a resize changes page breaks. */
  private anchor?: string;
  private listeners = new Set<() => void>();
  private snapshot = { page: 0, count: 1 };

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  getSnapshot = () => this.snapshot;

  set(page: number, count: number) {
    const p = Math.max(0, Math.min(count - 1, page));
    if (p === this.page && count === this.count) return;
    this.page = p;
    this.count = count;
    this.snapshot = { page: p, count };
    for (const fn of this.listeners) fn();
  }
  show(page: number, key?: string) {
    this.anchor = key ?? [...this.keys].find(([, i]) => i === page)?.[0];
    this.set(page, this.count);
  }
  pageForLayout(reset: boolean) {
    if (reset) {
      this.anchor = undefined;
      return 0;
    }
    return (this.anchor ? this.keys.get(this.anchor) : undefined) ?? this.page;
  }
  /** Show the page that holds the item with this key. */
  showKey(key: string) {
    const page = this.keys.get(key);
    if (page !== undefined) this.show(page, key);
  }
  prev = () => this.show(this.page - 1);
  next = () => this.show(this.page + 1);
}

/** A PagerStore for this component's lifetime. */
export function usePager(): PagerStore {
  const [store] = useState(() => new PagerStore());
  return store;
}

/** { page, count } of a store, re-rendering on change. */
export function usePagerState(store: PagerStore) {
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}

/** Lay out once before paint. ResizeObserver also reports the initial size,
 * so only repeat the work for a real resize or a change in font metrics. */
export function watchLayout(box: HTMLElement, layout: () => void) {
  let width = box.clientWidth;
  let height = box.clientHeight;
  let frame = 0;
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(layout);
  };
  const observer = new ResizeObserver(() => {
    if (width === box.clientWidth && height === box.clientHeight) return;
    width = box.clientWidth;
    height = box.clientHeight;
    schedule();
  });
  layout();
  observer.observe(box);
  document.fonts.addEventListener("loadingdone", schedule);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    document.fonts.removeEventListener("loadingdone", schedule);
  };
}

/**
 * Split a list's element children into pages that fit the list's own height:
 * a page holds as many whole items as fit (an item taller than the box gets a
 * page of its own). Items are measured with their border box plus the list's
 * row-gap; margins between items are not counted, so space paged blocks with
 * `gap`, never `margin-top`.
 *
 * A block holding a `[data-flow]` element (a list of rows: facts, steps,
 * points) does not jump whole to the next page when it does not fit: its rows
 * fill the rest of the page and the others carry on over. Whatever stands
 * before the rows (a label) stays with the first row. Such a page then holds
 * rows, not the block; `showPage` shows the block wherever one of its rows is.
 */
export function layoutPages(list: HTMLElement): HTMLElement[][] {
  const items = [...list.children] as HTMLElement[];
  for (const el of items) el.hidden = false;
  for (const row of flowRowsIn(list)) row.hidden = false;
  const box = list.clientHeight;
  if (!box) return [items];
  const pages: HTMLElement[][] = [[]];
  let used = 0;
  const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
  const place = (el: HTMLElement, h: number) => {
    const cur = pages.at(-1)!;
    const need = (cur.length ? gap : 0) + h;
    if (cur.length && used + need > box + 0.5) {
      pages.push([el]);
      used = h;
    } else {
      cur.push(el);
      used += need;
    }
  };
  for (const el of items) {
    const rect = el.getBoundingClientRect();
    const cur = pages.at(-1)!;
    const fits = used + (cur.length ? gap : 0) + rect.height <= box + 0.5;
    const rows = fits ? [] : flowRows(el);
    if (rows.length < 2) {
      place(el, rect.height);
      continue;
    }
    // Rows: the first carries what stands above it, the last what is below it.
    const tops = rows.map((row) => row.getBoundingClientRect());
    rows.forEach((row, i) => {
      const top = i ? tops[i].top : rect.top;
      const bottom = i === rows.length - 1 ? rect.bottom : tops[i + 1].top;
      const page = pages.at(-1)!;
      // A row that starts a new page sits right under the page top (no head).
      if (i && page.length && used + (bottom - tops[i].top) > box + 0.5) {
        pages.push([row]);
        used = bottom - tops[i].top;
        return;
      }
      if (i) {
        page.push(row);
        used += bottom - top;
      } else place(row, bottom - top);
    });
  }
  return pages;
}

/** Show one page of `layoutPages`: its items, and the blocks its rows belong to. */
export function showPage(list: HTMLElement, pages: HTMLElement[][], current: number) {
  pages.forEach((group, i) => group.forEach((el) => (el.hidden = i !== current)));
  for (const el of [...list.children] as HTMLElement[]) {
    const rows = flowRows(el);
    if (rows.length && !pages.some((group) => group.includes(el)))
      el.hidden = rows.every((row) => row.hidden);
  }
}

/** The page item (a direct child of the list) an element belongs to. */
export function pageItem(list: HTMLElement, el: HTMLElement) {
  let item: HTMLElement | null = el;
  while (item && item.parentElement !== list) item = item.parentElement;
  return item;
}

function flowRows(el: HTMLElement): HTMLElement[] {
  const flow = el.matches("[data-flow]") ? el : el.querySelector<HTMLElement>("[data-flow]");
  return flow ? ([...flow.children] as HTMLElement[]) : [];
}

function flowRowsIn(list: HTMLElement): HTMLElement[] {
  return [...list.querySelectorAll<HTMLElement>("[data-flow] > *")];
}

/** Sentences of a paragraph, for splitting a tall text block into pages. */
export const sentences = (text: string) => text.trim().split(/(?<=[.!?。])\s+(?=\S)/);

/* ---------- Row window ---------- */

/**
 * Show only the rows of a table body that fit its box, around the current row
 * (or the last row when none is current). Hidden rows stay in the DOM so
 * tables keep their behaviour; nothing scrolls. `box` bounds the table (header
 * included). With a pager, show a newest-first log in fixed-height pages,
 * returning to the newest entries when playback changes.
 */
export function useRowWindow(
  box: RefObject<HTMLElement | null>,
  tbody: RefObject<HTMLTableSectionElement | null>,
  deps: unknown[],
  {
    current = (rows: HTMLTableRowElement[]) => rows.findIndex((r) => r.ariaCurrent === "true"),
    before = 0.4,
    pager,
  }: {
    current?: (rows: HTMLTableRowElement[]) => number;
    before?: number;
    pager?: PagerStore;
  } = {},
) {
  useLayoutEffect(() => {
    const boxEl = box.current;
    const body = tbody.current;
    if (!boxEl || !body) return;
    const rows = [...body.rows];
    let fit = 1;
    let first = 0;
    let lastPage = 0;
    const showPage = () => {
      const start = (pager?.page ?? 0) * fit;
      rows.forEach((r, i) => (r.hidden = i < start || i >= start + fit));
    };
    pager?.show(0);
    const refresh = () => {
      if (pager && pager.page !== lastPage) first = pager.page * fit;
      rows.forEach((r) => (r.hidden = false));
      const head = boxEl.querySelector("thead")?.getBoundingClientRect().height ?? 0;
      const room = boxEl.clientHeight - head - 4;
      const rowH = rows[0]?.getBoundingClientRect().height || 1;
      fit = Math.max(1, Math.floor(room / rowH));
      if (pager) {
        pager.set(Math.floor(first / fit), Math.max(1, Math.ceil(rows.length / fit)));
        lastPage = pager.page;
        showPage();
        return;
      }
      if (rows.length <= fit) return;
      const cur = current(rows);
      const at = cur >= 0 ? cur : rows.length - 1;
      let start = Math.max(0, at - Math.floor(fit * before));
      start = Math.min(start, rows.length - fit);
      rows.forEach((r, i) => (r.hidden = i < start || i >= start + fit));
    };
    const stop = watchLayout(boxEl, refresh);
    const unsubscribe = pager?.subscribe(showPage);
    return () => {
      stop();
      unsubscribe?.();
    };
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- callers pass what the rows depend on
  }, deps);
}

/**
 * Timelines follow the current row. Logs page through completed events,
 * starting on the current or newest page. Narrow screens show the whole table.
 */
export function useFollowRows(
  box: RefObject<HTMLElement | null>,
  deps: unknown[],
  {
    before = 0.4,
    current,
    pager,
  }: {
    before?: number;
    current?: (tbody: HTMLTableSectionElement) => HTMLTableRowElement | null;
    pager?: PagerStore;
  } = {},
) {
  useLayoutEffect(() => {
    const boxEl = box.current;
    if (!boxEl) return;
    const desktop = matchMedia(CONSOLE_QUERY);
    let pages: HTMLTableRowElement[][] = [];
    let anchor: HTMLTableRowElement | undefined;
    let lastPage = 0;
    const showLog = () => {
      pages.forEach((page, i) => {
        for (const row of page) row.hidden = i !== pager?.page;
      });
    };
    const refresh = () => {
      const tbody = boxEl.querySelector("tbody");
      // Only a manual page turn changes the anchor. Repeated resizing should
      // keep the same entry, and fresh playback starts a new effect.
      if (pager && pager.page !== lastPage) anchor = pages[pager.page]?.at(-1);
      pages = [];
      lastPage = 0;
      if (!tbody) return pager?.set(0, 1);
      const rows = [...tbody.rows];
      rows.forEach((r) => (r.hidden = false));
      if (
        !rows.length ||
        !desktop.matches ||
        !boxEl.clientHeight ||
        boxEl.scrollHeight <= boxEl.clientHeight + 1
      )
        return pager?.set(0, 1);
      if (pager) {
        const focus = document.activeElement;
        const focused = focus instanceof HTMLElement && tbody.contains(focus) ? focus : null;
        const active = focused?.closest("tr") ?? anchor ?? current?.(tbody);
        pages = [[]];
        // Fixed columns keep their widths when rows disappear. Measure the
        // whole table once instead of forcing a layout per packet or command.
        if (getComputedStyle(tbody.parentElement!).tableLayout === "fixed") {
          const room =
            boxEl.clientHeight - boxEl.scrollHeight + tbody.getBoundingClientRect().height;
          let used = 0;
          for (const row of rows.reverse()) {
            const height = row.getBoundingClientRect().height;
            if (pages[0].length && used + height > room + 0.5) {
              pages.unshift([]);
              used = 0;
            }
            pages[0].push(row);
            used += height;
          }
        } else {
          // Automatic columns can rewrap. Fit the actual visible rows.
          rows.forEach((row) => (row.hidden = true));
          for (const row of rows.reverse()) {
            row.hidden = false;
            if (pages[0].length && boxEl.scrollHeight > boxEl.clientHeight + 1) {
              for (const placed of pages[0]) placed.hidden = true;
              pages.unshift([]);
            }
            pages[0].push(row);
          }
        }
        const page = active ? pages.findIndex((group) => group.includes(active)) : -1;
        pager.set(page < 0 ? pages.length - 1 : page, pages.length);
        lastPage = pager.page;
        showLog();
        // Measuring hidden rows can move focus to the document body.
        focused?.focus({ preventScroll: true });
        return;
      }
      const heights = rows.map((r) => r.getBoundingClientRect().height);
      const total = heights.reduce((a, b) => a + b, 0);
      const room = boxEl.clientHeight - (boxEl.scrollHeight - total) - 2;
      const cur = current?.(tbody);
      // Before the first event nothing is current: show the table from its top.
      const at = cur && rows.includes(cur) ? rows.indexOf(cur) : 0;
      let start = at;
      let end = at;
      let used = heights[at];
      for (;;) {
        const wantBefore =
          start > 0 && (at - start < before * (end - start + 2) || end === rows.length - 1);
        const i = wantBefore ? start - 1 : end + 1;
        if (i < 0 || i >= rows.length || used + heights[i] > room) break;
        used += heights[i];
        if (wantBefore) start = i;
        else end = i;
      }
      rows.forEach((r, i) => (r.hidden = i < start || i > end));
      // Safety net for rounding: drop rows from the end farther from the current one.
      while (boxEl.scrollHeight > boxEl.clientHeight + 1 && end > start) {
        if (end - at >= at - start) rows[end--].hidden = true;
        else rows[start++].hidden = true;
      }
    };
    const stop = watchLayout(boxEl, refresh);
    const unsubscribe = pager?.subscribe(showLog);
    desktop.addEventListener("change", refresh);
    return () => {
      stop();
      unsubscribe?.();
      desktop.removeEventListener("change", refresh);
    };
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- callers pass what the rows depend on
  }, deps);
}

/* ---------- Console rows ---------- */

/**
 * Console rows: the records plate spans the middle row and the deck row, the
 * lesson spans the stage row and the middle row. The middle row is exactly
 * what the records need beyond the deck (--records-extra), so a taller
 * records plate takes its height from the stage and the lesson keeps
 * everything above the deck. The wanted records height is read from the
 * records plate's scroll-margin-top (set to var(--records-h) by the shell).
 */
export function useConsoleRows(
  consoleEl: RefObject<HTMLElement | null>,
  records: RefObject<HTMLElement | null>,
  deck: RefObject<HTMLElement | null>,
) {
  useLayoutEffect(() => {
    const grid = consoleEl.current;
    const rec = records.current;
    const dk = deck.current;
    if (!grid || !rec || !dk) return;
    const update = () => {
      const want = parseFloat(getComputedStyle(rec).scrollMarginTop) || 0;
      const gap = parseFloat(getComputedStyle(grid).rowGap) || 0;
      const extra = Math.max(0, want - dk.getBoundingClientRect().height - gap);
      grid.style.setProperty("--records-extra", `${Math.round(extra)}px`);
    };
    const observer = new ResizeObserver(update);
    observer.observe(dk);
    observer.observe(grid);
    update();
    return () => observer.disconnect();
  }, [consoleEl, records, deck]);
}
