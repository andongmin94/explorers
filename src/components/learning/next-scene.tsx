// The foot of the 해설 tab: the next key scene, one press away. It fills the
// panel's bottom with where the lesson goes next instead of empty glass, and
// names an unseen scene only as the scene list does (no spoilers). It is the
// list's last block, so it never pushes the explanation onto another page.
import { ChevronRightIcon } from "lucide-react";

import { LABELS } from "@/lib/lesson-kit.ts";
import type { PagedItem } from "./pager.tsx";

export function NextScene({
  number,
  total,
  title,
  onGo,
}: {
  /** 1-based number of the next scene. */
  number: number;
  total: number;
  title: React.ReactNode;
  onGo: () => void;
}) {
  return (
    <button
      type="button"
      data-action="next-scene"
      onClick={onGo}
      className="flex w-full min-w-0 flex-none cursor-pointer items-center gap-2.5 rounded-note border-0 bg-fill-3 px-3 py-2 text-start hover:bg-fill-2 focus-visible:ring-focus"
    >
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="text-caption text-label-2 tabular-nums">
          다음 {LABELS.scene} {number}/{total}
        </span>
        <span className="truncate text-control font-semibold text-label">{title}</span>
      </span>
      <ChevronRightIcon aria-hidden="true" className="size-4 flex-none text-label-2" />
    </button>
  );
}

type Scene = Parameters<typeof NextScene>[0];

/** The 해설 blocks with the next scene as the last one, held to the bottom. */
export function withNextScene(items: PagedItem[], scene: Scene | null | undefined | false) {
  if (!scene) return items;
  return [
    ...items,
    { key: "next-scene", note: true, className: "mt-auto", node: <NextScene {...scene} /> },
  ];
}
