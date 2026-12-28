// The foot of the 해설 tab, under its paged blocks: the next key scene, one
// press away, beside the pager. It stays put on every page of the
// explanation, and names an unseen scene only as the scene list does (no
// spoilers).
import { ChevronRightIcon } from "lucide-react";
import { useLayoutEffect, useRef } from "react";

import { LABELS, type ProgressSummary } from "@/lib/lesson-kit.ts";
import type { PagerStore } from "@/lib/fit.ts";
import { Pager } from "./pager.tsx";
import { ProgressLine } from "./recap.tsx";

export interface NextScene {
  /** 1-based number of the next scene. */
  number: number;
  total: number;
  title: string;
  onGo: () => void;
}

export function SceneFoot({
  scene,
  summary,
  progressLabel,
  pager,
  label,
}: {
  /** The next key scene; nothing after the last one. */
  scene: NextScene | null | undefined | false;
  /** At the end of the lesson: how far the learner got, in the scene key's place. */
  summary?: ProgressSummary | false;
  progressLabel?: string;
  pager: PagerStore;
  /** The pager's name. */
  label: string;
}) {
  const foot = useRef<HTMLDivElement>(null);
  const pressed = useRef(false);
  const last = !scene;

  // The button goes away at the last scene: keep the keyboard in the panel.
  useLayoutEffect(() => {
    if (!last || !pressed.current) return;
    pressed.current = false;
    if (document.activeElement === document.body)
      foot.current?.closest<HTMLElement>('[role="tabpanel"]')?.focus({ preventScroll: true });
  }, [last]);

  return (
    <div ref={foot} className="flex min-w-0 items-center gap-2.5">
      {scene && (
        <button
          type="button"
          data-action="next-scene"
          title={scene.title}
          onClick={() => {
            pressed.current = true;
            scene.onGo();
          }}
          className="mt-2 flex min-h-7 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-note border-0 bg-fill-3 px-2.5 py-0 text-start hover:bg-fill-2 focus-visible:ring-focus phone:min-h-11"
        >
          <span className="flex-none text-caption text-label-2 tabular-nums">
            다음 {LABELS.scene} {scene.number}/{scene.total}
          </span>{" "}
          <span className="min-w-0 flex-1 truncate text-caption font-semibold text-label">
            {scene.title}
          </span>
          <ChevronRightIcon aria-hidden="true" className="size-4 flex-none text-label-2" />
        </button>
      )}
      {!scene && summary && (
        <ProgressLine
          summary={summary}
          label={progressLabel}
          className="flex-1 pt-2"
          meterClass="min-[1100px]:hidden"
        />
      )}
      <Pager pager={pager} label={label} className="ms-auto flex-none" />
    </div>
  );
}
