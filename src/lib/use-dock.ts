// Where a prediction sheet stands: beside the scene the question is about,
// never over it. On a wide window it takes the place of the lesson column, on
// a phone held sideways that of the deck; stacked, it rises from the bottom
// edge (the sheet's own classes) with the scene scrolled to the top.
import { useLayoutEffect, useState, type CSSProperties } from "react";

const MARGIN = 8;
const WIDE = "(min-width: 1100px)";
const BESIDE = "(min-width: 600px) and (max-width: 1099px) and (max-height: 500px)";

function measure(): CSSProperties | null {
  const wide = matchMedia(WIDE).matches;
  if (!wide && !matchMedia(BESIDE).matches) return null;
  const column = document.querySelector(`[data-plate="${wide ? "side" : "deck"}"]`);
  if (!column) return null;
  const box = column.getBoundingClientRect();
  const top = wide ? Math.max(MARGIN, box.top) : MARGIN;
  const room = window.innerHeight - top - MARGIN;
  return {
    left: box.left,
    top,
    width: box.width,
    maxHeight: room,
    minHeight: Math.min(box.height, room),
    translate: "none",
  };
}

/** The docked sheet's box; null while it is a bottom sheet. */
export function useDock(open: boolean): CSSProperties | null {
  const [box, setBox] = useState<CSSProperties | null>(null);
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => setBox(measure());
    const stage = document.querySelector<HTMLElement>('[data-plate="stage"]');
    if (stage && !matchMedia("(min-width: 1100px) and (min-height: 700px)").matches)
      window.scrollTo({ top: stage.getBoundingClientRect().top + window.scrollY - MARGIN });
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [open]);
  return box;
}
