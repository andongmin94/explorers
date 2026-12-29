// 비교 for the CPU: both methods on the same jobs — two run charts, six
// metrics (the better value in bold) and the 갈림길 note; RR adds the
// quantum sweep. On the desktop the table sits left, runs and note right.
import { ComparisonSheet, SheetSection } from "@/components/learning/comparison.tsx";
import { Table, Td, Th, rowClass } from "@/components/ui/table.tsx";
import { Label, Text } from "@/components/ui/typography.tsx";
import { cn } from "@/lib/cn.ts";
import { colorOf, keepUnits, number } from "./format.ts";
import { josa } from "./josa.ts";
import { METHODS, lessonRuns, type Lesson } from "./lessons.ts";
import type { Algorithm, ComparisonCopy, SimResult, Stats } from "./types.ts";

type Key =
  | "averageResponse"
  | "averageWaiting"
  | "averageTurnaround"
  | "makespan"
  | "utilization"
  | "contextSwitches";
const ROWS: [string, string, Key, string][] = [
  ["평균 최초 응답", "도착 → 첫 CPU 실행", "averageResponse", "ms"],
  ["평균 대기 시간(준비 큐)", "준비 큐에서 기다린 시간", "averageWaiting", "ms"],
  ["평균 반환 시간", "도착 → 완료", "averageTurnaround", "ms"],
  ["전체 완료 시각", "모든 작업이 끝난 시각", "makespan", "ms"],
  ["CPU 활용률", "실행 시간 ÷ 전체 시간", "utilization", "%"],
  ["문맥 교환", "서로 다른 작업 사이의 전환(작업 전환)", "contextSwitches", "회"],
];

export function CpuComparison({
  lesson,
  open,
  onOpenChange,
  algorithm,
  quantum,
  onTryOther,
  onSeek,
}: {
  lesson: Lesson;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  algorithm: Algorithm;
  quantum: number;
  onTryOther: (other: Algorithm) => void;
  onSeek: (time: number) => void;
}) {
  const hasIo = lesson.processes.some((p) => p.io.length);
  const other = lesson.methods.find((m) => m !== algorithm)!;
  const runs = open ? lessonRuns(lesson, quantum) : null;
  const summary = runs && lesson.content.compare(runs, { quantum, processes: lesson.processes });
  const fork = runs && forkTime(runs[lesson.methods[0]], runs[lesson.methods[1]]);
  const methodLabel = (m: Algorithm) => (m === "rr" ? `RR · ${quantum} ms` : METHODS[m].label);
  return (
    <ComparisonSheet
      open={open}
      onOpenChange={onOpenChange}
      title={lesson.question}
      conclusion={summary && keepUnits(summary.head)}
      otherLabel={`${josa(METHODS[other].label, "으로")} 다시 보기`}
      onTryOther={() => onTryOther(other)}
      onFork={fork === null ? undefined : () => onSeek(fork)}
      className="cpu-compare console:w-[min(980px,calc(100vw-48px))]"
      bodyClassName={cn(
        "console:grid console:grid-cols-2 console:grid-rows-[auto_auto_1fr] console:items-start console:gap-x-7 console:gap-y-0",
        "console:[&>div:nth-child(1)]:[grid-area:1/1/2/3] console:[&>div:nth-child(2)]:[grid-area:2/2]",
        "console:[&>div:nth-child(3)]:[grid-area:2/1/4/2] console:[&>div:nth-child(3)]:pt-4 console:[&>div:nth-child(4)]:[grid-area:3/2]",
      )}
    >
      {runs && summary && (
        <Body
          lesson={lesson}
          runs={runs}
          labels={lesson.methods.map(methodLabel)}
          hasIo={hasIo}
          summary={summary}
        />
      )}
    </ComparisonSheet>
  );
}

/** The time at which the two runs first put a different job on the CPU. */
function forkTime(a: SimResult, b: SimResult) {
  const at = (run: SimResult, t: number) =>
    run.segments.find((s) => s.start <= t && t < s.end)?.id ?? null;
  const end = Math.max(a.stats.makespan, b.stats.makespan);
  for (let t = 0; t < end; t++) if (at(a, t) !== at(b, t)) return t;
  return null;
}

function Body({
  lesson,
  runs,
  labels,
  hasIo,
  summary,
}: {
  lesson: Lesson;
  runs: Record<Algorithm, SimResult>;
  labels: string[];
  hasIo: boolean;
  summary: ComparisonCopy;
}) {
  const [a, b] = lesson.methods.map((m) => runs[m]);
  const scale = Math.max(a.stats.makespan, b.stats.makespan);
  const showUtilization = hasIo || a.stats.idle > 0 || b.stats.idle > 0;
  const rows = ROWS.filter(([, , key]) => showUtilization || key !== "utilization");
  const better = (key: Key, x: number, y: number) => {
    if (x === y) return ["", ""];
    const higherIsBetter = key === "utilization";
    const xWins = higherIsBetter ? x > y : x < y;
    return xWins ? ["font-bold", ""] : ["", "font-bold"];
  };
  return (
    <>
      <SheetSection className="grid grid-cols-[72px_minmax(0,1fr)_44px] items-center gap-x-3 gap-y-2.5">
        {[a, b].map((run, i) => (
          <Lane key={labels[i]} label={labels[i]} run={run} scale={scale} />
        ))}
      </SheetSection>
      <SheetSection className="overflow-x-auto">
        <Table>
          <thead>
            <tr>
              <Th>지표</Th>
              <Th>{labels[0]}</Th>
              <Th>{labels[1]}</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([title, description, key, unit]) => {
              const [betterA, betterB] = better(
                key,
                a.stats[key as keyof Stats] as number,
                b.stats[key as keyof Stats] as number,
              );
              return (
                <tr key={key} className={rowClass}>
                  <Td>
                    {title}
                    <span className="block text-caption text-label-2">{description}</span>
                  </Td>
                  <Td className={cn("whitespace-nowrap tabular-nums", betterA)}>
                    {number(a.stats[key])}
                    {unit}
                  </Td>
                  <Td className={cn("whitespace-nowrap tabular-nums", betterB)}>
                    {number(b.stats[key])}
                    {unit}
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </SheetSection>
      <SheetSection>
        <Text>{keepUnits(summary.body)}</Text>
        {summary.caveat && <Text className="mt-1.5 text-label-2">{keepUnits(summary.caveat)}</Text>}
        {summary.extra && (
          // The sweep marks the current quantum in <b>; the text is ours (lessons.ts).
          <p
            className="mt-1.5 text-caption text-label-2 keep-all"
            // oxlint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{ __html: keepUnits(summary.extra) }}
          />
        )}
      </SheetSection>
    </>
  );
}

function Lane({ label, run, scale }: { label: string; run: SimResult; scale: number }) {
  return (
    <>
      <Label>{label}</Label>
      <div className="@container relative h-7 rounded-full bg-fill-3">
        {run.segments.map((s) => (
          <span
            key={s.start}
            title={`${s.start}–${s.end} ms · ${s.id || "유휴"}`}
            className={cn(
              "@container absolute top-[3px] bottom-[3px] flex min-w-1 items-center justify-center overflow-hidden rounded-full border border-transparent bg-clip-padding",
              "font-sans text-caption font-semibold whitespace-nowrap text-(--on-job) tabular-nums @max-[320px]:text-transparent",
              s.id
                ? "bg-[var(--c)]"
                : "[background:repeating-linear-gradient(135deg,var(--fill-1)_0_3px,transparent_3px_7px)_padding-box] font-medium text-label-2 shadow-[inset_0_0_0_1px_var(--separator)]",
            )}
            style={
              {
                "--c": colorOf(s.id),
                left: `${(s.start / scale) * 100}%`,
                width: `${((s.end - s.start) / scale) * 100}%`,
              } as React.CSSProperties
            }
          >
            {s.end - s.start >= 2 && (
              <span className={s.id ? "@max-[1.25rem]:hidden" : "@max-[1.75rem]:hidden"}>
                {s.id || "유휴"}
              </span>
            )}
          </span>
        ))}
      </div>
      <span className="text-right text-caption font-semibold text-label-2 tabular-nums">
        {run.stats.makespan} ms
      </span>
    </>
  );
}
