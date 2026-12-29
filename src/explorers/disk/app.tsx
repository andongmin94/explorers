// 디스크 스케줄링 탐색기: one lesson per page (?lesson=scan-look|cscan). The
// shell (toolbar, rail, console, footer) comes from src/components/shell;
// this file wires the lesson's playback, panels and sheets together.
import { ChartColumnIcon, SlidersHorizontalIcon } from "lucide-react";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";

import { Console, Footer, Kbd, Stage } from "@/components/shell/console.tsx";
import { LessonRail } from "@/components/shell/lesson-rail.tsx";
import { ExplorerPage } from "@/components/shell/page.tsx";
import { Toolbar, ToolbarKey } from "@/components/shell/toolbar.tsx";
import { Label } from "@/components/ui/typography.tsx";
import { Led, Readout, Tag } from "@/components/ui/content.tsx";
import { createProgress, LABELS } from "@/lib/lesson-kit.ts";
import { currentLesson, progressIdFor, replaceLessonQuery } from "@/lib/lesson-rail.ts";
import { useExplorerShortcuts } from "@/lib/shortcuts.ts";
import { PHONE } from "@/lib/use-media-query.ts";
import { DiskComparison } from "./comparison.tsx";
import { DiskDeck } from "./deck.tsx";
import { InputSheet } from "./input-sheet.tsx";
import { DiskScene } from "./disk-scene.tsx";
import { fix } from "./format.ts";
import { buildLesson, LESSONS, type Lesson } from "./lessons.ts";
import { Playback, useHead, useLiveTotal, usePlayback, type PlaybackSnapshot } from "./playback.ts";
import { DiskPrediction, type Quiz } from "./prediction.tsx";
import { DiskRecords, type RecordTab } from "./records.tsx";
import { DiskSide, type SideTab } from "./side.tsx";

const RECORD_TABS: RecordTab[] = ["path", "log", "results"];

export function App() {
  const lesson = useMemo(() => buildLesson(currentLesson(LESSONS).id), []);
  const [progress] = useState(() =>
    createProgress(progressIdFor("disk", LESSONS, lesson), lesson.totals),
  );
  // A rejected input also invalidates its position, autoplay and dialog actions.
  const [problem] = useState(() => (matchMedia(PHONE).matches ? null : lesson.problem));
  const [search] = useState(() => (problem ? "" : location.search));
  const [playback] = useState(() => new Playback(lesson, progress, search));
  const snap = usePlayback(playback);
  const summary = useSyncExternalStore(progress.onChange, progress.summary);

  // Deep link: &record=log picks a records tab, &dialog=compare|predict opens one.
  const [query] = useState(() => new URLSearchParams(search));
  const [sideTab, setSideTab] = useState<SideTab>("lesson");
  const [recordTab, setRecordTab] = useState<RecordTab>(() => {
    const record = query.get("record") as RecordTab | null;
    return record && RECORD_TABS.includes(record) ? record : "path";
  });
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [inputOpen, setInputOpen] = useState(Boolean(problem));
  const openInput = () => {
    playback.pause();
    setInputOpen(true);
  };

  // After a method switch or a revealed prediction the scene takes focus
  // (and on a phone comes into view).
  useEffect(() => {
    playback.setOnFocusScene((block) => {
      const scene = document.getElementById("disk-scene");
      scene?.focus({ preventScroll: true });
      if (window.matchMedia("(max-width: 759px)").matches)
        scene?.scrollIntoView({ block, behavior: "instant" });
    });
    return () => playback.setOnFocusScene(null);
  }, [playback]);

  const index = snap.committed + 1;
  const prediction =
    !snap.busy && index <= snap.n ? lesson.predictionFor(snap.algorithm, index) : null;
  const openPrediction =
    prediction && prediction.choices.length > 1
      ? () => {
          playback.pause();
          setQuiz({
            algorithm: snap.algorithm,
            index,
            head: playback.current().state.head,
            prediction,
          });
        }
      : undefined;
  const openComparison = () => {
    playback.pause();
    progress.markCompared();
    setCompareOpen(true);
  };

  // Deep links that play or open something, once.
  useEffect(() => {
    if (query.get("play") === "next") playback.next();
    // oxlint-disable-next-line react/set-state-in-effect -- a deep link opens its sheet once, on load
    if (query.get("dialog") === "compare") openComparison();
    if (query.get("dialog") === "predict") openPrediction?.();
    if (query.get("dialog") === "input" && lesson.custom) openInput();
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- once, on load
  }, []);

  useEffect(() => {
    if (problem) return;
    replaceLessonQuery({
      algo: snap.algorithm === lesson.algorithms[0] ? null : snap.algorithm,
      step: snap.committed || null,
      record: recordTab === "path" ? null : recordTab,
      play: null,
      dialog: null,
    });
  }, [lesson, problem, snap.algorithm, snap.committed, recordTab]);

  // Keyboard: Space play/pause, ←/→ one request, R back to the start (not
  // while a sheet is open or a control has focus). Hidden tab: pause.
  const sheetOpen = quiz !== null || compareOpen || inputOpen;
  useExplorerShortcuts(
    [
      { keys: "space", run: () => playback.togglePlay(), description: "재생·정지" },
      {
        keys: "arrowright",
        run: () => playback.jump(playback.index + 1),
        description: "다음 요청",
      },
      { keys: "arrowleft", run: () => playback.back(), description: "이전 요청" },
      { keys: "r", run: () => playback.reset(), description: "처음으로" },
    ],
    { enabled: !sheetOpen },
  );
  useEffect(() => {
    const onVisibility = () => document.hidden && playback.pause();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [playback]);

  const names = lesson.names;
  return (
    <ExplorerPage>
      <Toolbar
        explorer="disk"
        caption="보면서 이해하는 운영체제"
        lessonNumber={lesson.number}
        lessonTitle={fix(lesson.name)}
        actions={
          <>
            {lesson.custom && (
              <ToolbarKey data-action="edit-input" onClick={openInput}>
                <SlidersHorizontalIcon aria-hidden="true" />
                <span>입력 바꾸기</span>
              </ToolbarKey>
            )}
            <ToolbarKey data-action="compare" onClick={openComparison}>
              <ChartColumnIcon aria-hidden="true" />
              <span>{LABELS.compare}</span>
            </ToolbarKey>
          </>
        }
      />
      <Console>
        <LessonRail
          explorer="disk"
          title="디스크 스케줄링"
          lessons={LESSONS}
          current={lesson.id}
          progress={progress}
          experiment={
            lesson.progressKey && !lesson.problem
              ? { progressKey: lesson.progressKey, algo: snap.algorithm, step: snap.committed }
              : undefined
          }
        />
        <Stage
          label="요청 선택과 헤드 이동"
          className="phone:[&>div:first-child]:flex-wrap"
          head={
            <>
              <Tag id="stage-mode">
                {names[snap.algorithm]} · {lesson.ruleShort[snap.algorithm]}
              </Tag>
              <Readouts playback={playback} total={snap.shownTotal} />
            </>
          }
          foot={<StatusLine lesson={lesson} snap={snap} />}
        >
          <DiskScene playback={playback} busy={snap.busy} />
        </Stage>
        <DiskDeck playback={playback} snap={snap} />
        <DiskSide
          playback={playback}
          snap={snap}
          tab={sideTab}
          onTab={setSideTab}
          progress={progress}
          summary={summary}
          onPredict={openPrediction}
          onCompare={openComparison}
          onEditInput={lesson.custom ? openInput : undefined}
        />
        <DiskRecords
          lesson={lesson}
          snap={snap}
          onPause={() => playback.pause()}
          tab={recordTab}
          onTab={setRecordTab}
          onSeek={(n) => playback.jump(n)}
        />
      </Console>
      <Footer
        shortcuts={
          <>
            조작: <Kbd>Space</Kbd> 재생·정지 <Kbd>←</Kbd>
            <Kbd>→</Kbd> 요청 이동 <Kbd>R</Kbd> 처음으로
          </>
        }
        sources={
          <>
            <a
              href="https://pages.cs.wisc.edu/~remzi/OSTEP/file-disks.pdf"
              target="_blank"
              rel="noreferrer"
            >
              학습 근거 · OSTEP 37 Hard Disk Drives ↗
            </a>{" "}
            · Silberschatz 11.2
          </>
        }
      />
      <DiskPrediction
        lesson={lesson}
        quiz={quiz}
        onClose={() => setQuiz(null)}
        onReveal={() => {
          setQuiz(null);
          playback.reveal();
        }}
        progress={progress}
      />
      {lesson.custom && (
        <InputSheet
          open={inputOpen}
          onOpenChange={(open) => {
            if (!open && problem) location.replace("?" + lesson.progressKey);
            else setInputOpen(open);
          }}
          input={lesson.custom}
          problem={problem}
        />
      )}
      <DiskComparison
        lesson={lesson}
        open={compareOpen}
        onOpenChange={setCompareOpen}
        algorithm={snap.algorithm}
        onTryOther={(other) => {
          setCompareOpen(false);
          playback.setAlgorithm(other);
        }}
        onJump={(index) => {
          setCompareOpen(false);
          playback.jump(index);
        }}
      />
    </ExplorerPage>
  );
}

/** 헤드 and 누적 이동 over the scene; the head follows the arm every frame. */
function Readouts({ playback, total: shown }: { playback: Playback; total: number }) {
  const head = useHead(playback);
  const total = useLiveTotal(playback) ?? shown;
  return (
    <div className="ms-auto flex items-center gap-2.5 phone:ms-0 phone:basis-full phone:gap-1.5">
      <Label>헤드</Label>
      <Readout
        glass
        id="lcd-head"
        className="me-1 min-w-[8.5ch] justify-center phone:min-w-0"
        aria-label="헤드 실린더"
      >
        {head}
        <small>CYL</small>
      </Readout>
      <Label>누적 이동</Label>
      <Readout
        glass
        id="lcd-total"
        className="min-w-[8.5ch] justify-center phone:min-w-0"
        aria-label="누적 이동"
      >
        {total}
        <small>CYL</small>
      </Readout>
    </div>
  );
}

/** The stage foot: the stage of the request in flight, or what is on screen. */
function StatusLine({ lesson, snap }: { lesson: Lesson; snap: PlaybackSnapshot }) {
  const text = lesson.phaseText(snap.phase, snap.phaseStep, snap.algorithm);
  return (
    <>
      <Led id="foot-led" on={snap.led} />
      <span id="status" className="text-label">
        {text.title}
      </span>
    </>
  );
}
