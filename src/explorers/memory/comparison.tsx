// 비교 for the memory explorer: the same accesses under both conditions in
// two columns (counts, a hit/fault trace) and the 갈림길 sentence.
import { ComparisonSheet, SheetSection } from "@/components/learning/comparison.tsx";
import { Readout } from "@/components/ui/content.tsx";
import { Index, Label, Text } from "@/components/ui/typography.tsx";
import { ro } from "@/lib/josa.ts";
import { LABELS } from "@/lib/lesson-kit.ts";
import { CRITERION, POLICY } from "./lessons.ts";
import { OutcomeLed, PageChip } from "./parts.tsx";
import type { Playback } from "./playback.ts";

export function MemoryComparison({
  playback,
  mode,
  open,
  onOpenChange,
  onReplayMode,
  onTurningPoint,
}: {
  playback: Playback;
  /** The condition on screen. */
  mode: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReplayMode: (id: string) => void;
  onTurningPoint: (index: number) => void;
}) {
  const lesson = playback.lesson;
  const { fork } = lesson;
  const { runs, extras, total } = playback;
  const other = lesson.modes.find((m) => m.id !== mode)!;
  const start = lesson.milestones(runs)[0];
  const frames = [...new Set(lesson.modes.map((m) => m.frameCount))]
    .map((n) => `${n}개`)
    .join("와 ");
  return (
    <ComparisonSheet
      open={open}
      onOpenChange={onOpenChange}
      eyebrow={`${LABELS.compare} · ${total}번의 접근 · 프레임 ${frames}`}
      title={start.heading ? String(start.heading) : `${start.title}?`}
      conclusion={conclusionOf(playback)}
      otherLabel={`${ro(other.label)} 다시 보기`}
      onTryOther={() => onReplayMode(other.id)}
      onFork={fork === null ? undefined : () => onTurningPoint(fork)}
    >
      <SheetSection>
        <div className="grid grid-cols-2 gap-[18px] phone:grid-cols-1">
          {lesson.modes.map((m) => {
            const r = runs[m.id];
            const sub =
              lesson.id === "belady"
                ? `${POLICY[m.algorithm]} · 같은 정책, 프레임 ${m.frameCount}개`
                : CRITERION[m.algorithm];
            return (
              <div key={m.id} className="flex min-w-0 flex-col items-start">
                <Label>
                  <Index>{m.label}</Index> {sub}
                </Label>
                <Readout className="mt-1.5">
                  {r.stats.faults}
                  <small>부재</small> {r.stats.hits}
                  <small>적중</small> {r.stats.replacements}
                  <small>교체</small>
                </Readout>
                <ol
                  aria-label={`${m.label} 접근별 결과`}
                  className="m-0 mt-3 grid w-full list-none grid-cols-5 gap-1 p-0"
                >
                  {r.steps.slice(1).map((s) => (
                    <li
                      key={s.index}
                      title={`${s.index}번째 ${s.page}: ${s.hit ? "적중" : "부재"}`}
                      className="grid justify-items-center gap-1.5"
                    >
                      <PageChip page={s.page} />
                      <OutcomeLed hit={Boolean(s.hit)} />
                      <span className="sr-only">{s.hit ? "적중" : "부재"}</span>
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
        </div>
      </SheetSection>
      <SheetSection className="mt-4! border-t border-separator-soft pt-3.5!">
        <Text
          // The 갈림길 sentence marks its lead in <b>; the text is ours (lessons.ts).
          // oxlint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: lesson.forkText(runs, extras) }}
        />
        <Text className="mt-1.5 text-label-2">{lesson.compareNote(runs, extras)}</Text>
        <Label as="p" className="mt-1.5 gap-4">
          <span className="inline-flex items-center gap-[7px]">
            <OutcomeLed hit />
            적중
          </span>
          <span className="inline-flex items-center gap-[7px]">
            <OutcomeLed hit={false} />
            부재
          </span>
        </Label>
      </SheetSection>
    </ComparisonSheet>
  );
}

/** Which run had fewer faults, with both counts. */
function conclusionOf({ lesson, runs }: Playback) {
  const [a, b] = lesson.modes;
  const [x, y] = [runs[a.id].stats.faults, runs[b.id].stats.faults];
  if (x === y) return `두 방식 모두 부재가 ${x}회입니다.`;
  const less = x < y ? a : b;
  return `${less.label}의 부재가 ${Math.abs(x - y)}회 적습니다(${a.label} ${x}회, ${b.label} ${y}회).`;
}
