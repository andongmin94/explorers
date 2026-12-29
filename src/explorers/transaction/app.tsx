// 트랜잭션 탐색기: one lesson per page. index.html runs lessons 01, 03 and 04
// (?lesson=…), deadlock.html lesson 02. Every lesson shares this console: the
// shell comes from src/components/shell, the lesson (page.ts) brings its
// runs, scene, 해설, records and comparison.
import { ChartColumnIcon } from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { Console, Footer, Kbd, Stage } from "@/components/shell/console.tsx";
import { sceneBoxClass } from "@/components/shell/console.tsx";
import { LessonRail } from "@/components/shell/lesson-rail.tsx";
import { ExplorerPage } from "@/components/shell/page.tsx";
import { Toolbar, ToolbarKey } from "@/components/shell/toolbar.tsx";
import { Led, Readout, Tag } from "@/components/ui/content.tsx";
import { cn } from "@/lib/cn.ts";
import { createProgress, LABELS } from "@/lib/lesson-kit.ts";
import { progressIdFor, replaceLessonQuery } from "@/lib/lesson-rail.ts";
import { useExplorerShortcuts } from "@/lib/shortcuts.ts";
import { TxDeck } from "./deck.tsx";
import { EXPLORER, LESSONS, RAIL_TITLE, lessonById, lessonNumber } from "./lessons.ts";
import type { TxPage } from "./page.ts";
import { pad } from "./parts.tsx";
import { Player, usePlayer } from "./player.ts";
import { TxRecords, type RecordTab } from "./records.tsx";
import { TxComparison, TxPrediction } from "./sheets.tsx";
import { TxSide, type SideTab } from "./side.tsx";
import type { Quiz } from "./types.ts";

export function App({ page }: { page: TxPage }) {
  const lesson = lessonById(page.lessonId)!;
  const [query] = useState(() => new URLSearchParams(location.search));
  const [player] = useState(
    () =>
      new Player({
        runs: page.runs,
        mode: page.modes.find((mode) => mode === query.get("mode")) ?? page.modes[0],
        step: Number(query.get("step")),
        stopAt: page.stopAt,
      }),
  );
  const snap = usePlayer(player);
  // Keep the original scene numbers for the default run. Only comparison and
  // recall are shared: an event in the other run can teach a different lesson.
  const { progress, scenes } = useMemo(() => {
    const scenes = page.milestones(snap.mode).map((m, i) => ({
      index: m.index,
      id: snap.mode === page.modes[0] ? String(i + 1) : `${snap.mode}:${i + 1}`,
    }));
    const progress = createProgress(progressIdFor(EXPLORER, LESSONS, page.lessonId), {
      resume: snap.mode === page.modes[0] ? undefined : { mode: snap.mode },
      scenes: scenes.map((m) => m.id),
      recall: page.recap.recall.length,
    });
    return { progress, scenes };
  }, [page, snap.mode]);
  useLayoutEffect(() => {
    if (snap.busy) return;
    const scene = scenes.find((m) => m.index === snap.done);
    if (scene) progress.markScene(scene.id);
  }, [progress, scenes, snap.done, snap.busy]);
  const summary = useSyncExternalStore(progress.onChange, progress.summary);

  const [sideTab, setSideTab] = useState<SideTab>("lesson");
  const [recordTab, setRecordTab] = useState<RecordTab>(() => {
    const record = query.get("record");
    return record === "log" || record === "results" ? record : "timeline";
  });
  useEffect(() => {
    replaceLessonQuery({
      mode: snap.mode === page.modes[0] ? null : snap.mode,
      step: snap.done || null,
      record: recordTab === "timeline" ? null : recordTab,
    });
  }, [page, snap.mode, snap.done, recordTab]);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);

  const openPrediction = (shown: Quiz) => {
    player.pause();
    setQuiz(shown);
  };
  const reveal = () => {
    setQuiz(null);
    const scene = document.getElementById("scene");
    scene?.focus({ preventScroll: true });
    scene?.scrollIntoView({ block: "nearest", behavior: "instant" });
    if (quiz?.revealToEnd) void player.revealResult();
    else void player.next();
  };
  const openComparison = () => {
    player.pause();
    progress.markCompared();
    setCompareOpen(true);
  };
  const switchMode = (mode: string) => {
    setCompareOpen(false);
    player.setMode(mode);
  };

  // Keyboard: Space play/pause, ←/→ one event, R back to the start (not while
  // a sheet is open or a control has focus). Leaving the tab pauses.
  const sheetOpen = quiz !== null || compareOpen;
  useExplorerShortcuts(
    [
      { keys: "space", run: () => player.play(), description: "재생·정지" },
      {
        keys: "arrowleft",
        run: () => void player.jump(player.snapshot().index - 1),
        description: "이전 사건",
      },
      {
        keys: "arrowright",
        run: () => void player.jump(player.snapshot().index + 1),
        description: "다음 사건",
      },
      { keys: "r", run: () => void player.jump(0), description: "처음으로" },
    ],
    { enabled: !sheetOpen },
  );
  useEffect(() => {
    const onVisibility = () => document.hidden && player.pause();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [player]);

  const steps = page.runs[snap.mode].steps;
  return (
    <ExplorerPage>
      <Toolbar
        explorer="transaction"
        caption="보면서 이해하는 데이터베이스"
        lessonNumber={lessonNumber(page.lessonId)}
        lessonTitle={lesson.title}
        actions={
          <ToolbarKey data-action="compare" onClick={openComparison}>
            <ChartColumnIcon aria-hidden="true" />
            <span>{LABELS.compare}</span>
          </ToolbarKey>
        }
      />
      <Console>
        <LessonRail
          explorer="transaction"
          title={RAIL_TITLE}
          lessons={LESSONS}
          current={page.lessonId}
          progress={progress}
        />
        <Stage
          label={page.stageLabel}
          head={
            <>
              <Tag id="stage-tag" className="phone:hidden">
                {page.stageTag(snap.mode)}
              </Tag>
              <Readout glass aria-hidden="true">
                <span id="step-count">{pad(snap.index)}</span>
                <small>/ {pad(snap.last)} 사건</small>
              </Readout>
            </>
          }
          foot={
            <>
              <Led id="status-led" on={snap.busy} />
              <span id="status" className="text-control text-label">
                {snap.status}
              </span>
            </>
          }
        >
          <TxSceneHost page={page} player={player} busy={snap.busy} />
        </Stage>
        <TxDeck page={page} player={player} snap={snap} />
        <TxSide
          page={page}
          player={player}
          snap={snap}
          tab={sideTab}
          onTab={setSideTab}
          progress={progress}
          summary={summary}
          onPredict={openPrediction}
          onCompare={openComparison}
        />
        <TxRecords
          page={page}
          tab={recordTab}
          onTab={setRecordTab}
          onPause={() => player.pause()}
          mode={snap.mode}
          snap={snap}
          steps={steps}
          onSeek={(index) => void player.jump(index)}
        />
      </Console>
      <Footer
        shortcuts={
          <>
            조작: <Kbd>Space</Kbd> 재생·정지 <Kbd>←</Kbd>
            <Kbd>→</Kbd> 사건 이동 <Kbd>R</Kbd> 처음으로
          </>
        }
        sources={
          <>
            학습 근거{" "}
            {page.sources.map((s, i) => (
              <span key={s.url}>
                {i > 0 && " · "}
                <a href={s.url} target="_blank" rel="noreferrer">
                  {s.title} ↗
                </a>
              </span>
            ))}
          </>
        }
      />
      <TxPrediction
        page={page}
        mode={snap.mode}
        quiz={quiz}
        onClose={() => setQuiz(null)}
        onReveal={reveal}
        progress={progress}
      />
      <TxComparison
        page={page}
        mode={snap.mode}
        open={compareOpen}
        onOpenChange={setCompareOpen}
        onMode={switchMode}
        onJump={(index) => {
          setCompareOpen(false);
          void player.jump(index);
        }}
      />
    </ExplorerPage>
  );
}

/** React owns the host element; the imperative scene owns everything inside it. */
function TxSceneHost({ page, player, busy }: { page: TxPage; player: Player; busy: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const scene = page.createScene(host.current!, player.onPhase);
    player.attachScene(scene);
    return () => {
      player.detachScene(scene);
      scene.destroy();
    };
  }, [page, player]);
  return (
    <div
      ref={host}
      id="scene"
      tabIndex={-1}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- the scene is one picture (the SVG inside is role="img")
      role="group"
      aria-label={page.sceneLabel}
      aria-busy={busy}
      className={cn(
        sceneBoxClass,
        "tx-scene min-h-0 outline-none stacked:overflow-hidden [@media(max-height:699px)]:overflow-hidden",
      )}
    />
  );
}
