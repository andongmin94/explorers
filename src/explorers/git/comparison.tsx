// 비교: lesson 03 compares its three resolutions (해결안 비교); 01 and 04 put
// their two methods in two columns; 02 sets two tips alone against a
// comparison with the common ancestor C0, line by line.
import { ComparisonSheet, SheetSection } from "@/components/learning/comparison.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Note } from "@/components/ui/content.tsx";
import { rowClass, Table, Td, Th } from "@/components/ui/table.tsx";
import { Text } from "@/components/ui/typography.tsx";
import { cn } from "@/lib/cn.ts";
import { ro } from "@/lib/josa.ts";
import { RESOLUTIONS } from "./engine.ts";
import { keepFlags, titleOf } from "./format.ts";
import type { BasesComparison, Lesson, MethodsComparison } from "./lesson-model.ts";
import { RowTh } from "./records.tsx";

const cellClass = "align-top [overflow-wrap:anywhere] keep-all";

export function GitComparison({
  lesson,
  open,
  onOpenChange,
  choice,
  onPlay,
  onFork,
}: {
  lesson: Lesson;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  choice: string | null;
  /** "merge로 다시 보기" / "이 해결안으로": play that variant from the fork. */
  onPlay: (variant: string) => void;
  /** "갈림길로 돌아가기". */
  onFork: () => void;
}) {
  const c = lesson.comparison;
  const shown = choice ?? lesson.defaultVariant;
  const other = c && "columns" in c ? c.columns.find((col) => col.variant !== shown) : undefined;
  return (
    <ComparisonSheet
      open={open}
      onOpenChange={onOpenChange}
      eyebrow={lesson.gate ? "해결안 비교" : undefined}
      title={lesson.gate ? "세 해결안의 병합 결과" : keepFlags(c!.title)}
      conclusion={
        lesson.gate
          ? "세 해결안 모두 C2와 C1을 부모로 갖는 C3를 만듭니다. C3에 담기는 제목 줄만 다릅니다."
          : keepFlags(c!.conclusion)
      }
      otherLabel={other && <>{keepFlags(ro(other.label))} 다시 보기</>}
      onTryOther={() => onPlay(other!.variant)}
      onFork={lesson.gate ? undefined : onFork}
      className="git-compare"
    >
      {open &&
        (lesson.gate ? (
          <Resolutions lesson={lesson} choice={choice} onPlay={onPlay} />
        ) : "lines" in c! ? (
          <Bases c={c} />
        ) : (
          <Methods c={c!} choice={choice} />
        ))}
    </ComparisonSheet>
  );
}

/** Lesson 03: the three resolutions side by side. */
function Resolutions({
  lesson,
  choice,
  onPlay,
}: {
  lesson: Lesson;
  choice: string | null;
  onPlay: (variant: string) => void;
}) {
  const final = (id: string) => lesson.simulate(id).steps.at(-1)!.state;
  const head = lesson.simulate("both").steps[8].state.commits.find((c) => c.id === "C2")!;
  return (
    <>
      <SheetSection className="overflow-x-auto">
        <Table>
          <thead>
            <tr>
              <Th className="phone:w-[42%]">해결안</Th>
              <Th>C3의 제목 줄</Th>
              <Th className="phone:hidden">C2와 다른 줄</Th>
              <Th />
            </tr>
          </thead>
          <tbody>
            {RESOLUTIONS.map((r) => {
              const action = r.id === choice ? "다시 보기" : "이 해결안으로";
              const diff =
                final(r.id).commits.find((c) => c.id === "C3")!.content === head.content ? 0 : 1;
              return (
                <tr
                  key={r.id}
                  className={rowClass}
                  aria-current={r.id === choice ? "true" : undefined}
                >
                  <Td className={cellClass}>
                    {r.label}
                    <span className="block text-caption text-label-2">{r.description}</span>
                  </Td>
                  <Td className={cellClass}>{titleOf(r.content)}</Td>
                  <Td className="font-mono phone:hidden">{diff}</Td>
                  <Td>
                    <Button
                      variant="filled"
                      size="sm"
                      data-compare={r.id}
                      aria-label={`${action} · ${r.label}`}
                      className="min-w-max"
                      onClick={() => onPlay(r.id)}
                    >
                      {action}
                    </Button>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </SheetSection>
    </>
  );
}

/** Lessons 01 and 04: the two methods as two columns, one row per aspect. */
function Methods({ c, choice }: { c: MethodsComparison; choice: string | null }) {
  return (
    <>
      <SheetSection>
        <Text>{keepFlags(c.fork)}</Text>
      </SheetSection>
      <SheetSection className="overflow-x-auto">
        <Table className="git-compare-table phone:table-fixed">
          <thead>
            <tr>
              <Th />
              {c.columns.map((col) => (
                <Th
                  key={col.variant}
                  aria-current={col.variant === choice ? "true" : undefined}
                  className="aria-[current=true]:text-accent-text phone:w-[35%]"
                >
                  {col.label}
                </Th>
              ))}
            </tr>
          </thead>
          <tbody>
            {c.rows.map((row, i) => (
              <tr key={row} className="even:[&>*]:bg-fill-4">
                <RowTh>{row}</RowTh>
                {c.columns.map((col) => (
                  <Td key={col.variant} className={cellClass}>
                    {keepFlags(col.values[i])}
                  </Td>
                ))}
              </tr>
            ))}
          </tbody>
        </Table>
      </SheetSection>
    </>
  );
}

/** Lesson 02: per line, what two tips alone decide vs what C0 lets Git decide. */
function Bases({ c }: { c: BasesComparison }) {
  const value = (line: string | null) => line?.split(": ")[1] ?? line ?? "";
  const changed = c.lines.filter((l) => l.ours !== l.theirs || l.base !== l.ours);
  return (
    <>
      <SheetSection>
        <Text>{keepFlags(c.fork)}</Text>
      </SheetSection>
      <SheetSection className="overflow-x-auto">
        <Table className="git-compare-table phone:min-w-[480px]">
          <thead>
            <tr>
              <Th>줄</Th>
              <Th>C2 · main</Th>
              <Th>C1 · feature</Th>
              <Th>두 끝만 비교</Th>
              <Th>C0와 함께 비교</Th>
            </tr>
          </thead>
          <tbody>
            {changed.map((l) => {
              const who = l.ours === l.base ? "feature" : "main";
              return (
                <tr key={l.label} className="even:[&>*]:bg-fill-4">
                  <RowTh>{l.label}</RowTh>
                  <Td className={cellClass}>{value(l.ours)}</Td>
                  <Td className={cellClass}>{value(l.theirs)}</Td>
                  <Td className={cellClass}>? 누가 바꿨는지 모름</Td>
                  <Td className={cellClass}>
                    {value(l.threeWay)} · C0 대비 {who}만 바꿈
                  </Td>
                </tr>
              );
            })}
            <tr className={cn(changed.length % 2 === 1 && "[&>*]:bg-fill-4")}>
              <RowTh>결과</RowTh>
              <Td colSpan={2} className={cn(cellClass, "text-label-2")}>
                같은 두 끝
              </Td>
              <Td className={cellClass}>사람이 {changed.length}줄을 정해야 함</Td>
              <Td className={cellClass}>병합 커밋 C3를 바로 만듦</Td>
            </tr>
          </tbody>
        </Table>
        <Note as="p" className="mt-2.5">
          {keepFlags(c.note)}
        </Note>
      </SheetSection>
    </>
  );
}
