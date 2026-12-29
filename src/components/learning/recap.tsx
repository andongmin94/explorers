// 정리 (docs/DESIGN.md → Learning model): 핵심 정리 points, 확인 문제
// answered without the scene (every choice has its why). <RecapActions> under
// them holds what is left to do. recapItems() returns the blocks for a <PagedList>, so a
// question and its answer split into whole pages instead of overflowing.
import { useState, type ReactNode } from "react";

import { Button, ButtonLink } from "@/components/ui/button.tsx";
import { Meter, Note } from "@/components/ui/content.tsx";
import { Label, Text } from "@/components/ui/typography.tsx";
import { cn } from "@/lib/cn.ts";
import { usePagerState, type PagerStore } from "@/lib/fit.ts";
import {
  choiceEntries,
  LABELS,
  nextExperiment,
  progressParts,
  recallVerdict,
  type ProgressSummary,
  type RecallChoice,
  type Misconception,
  type RecallQuestion,
} from "@/lib/lesson-kit.ts";
import { CONSOLE_QUERY, PHONE, useMediaQuery } from "@/lib/use-media-query.ts";
import { MisconceptionNote } from "./misconception.tsx";
import type { PagedItem } from "./pager.tsx";

/** Dots + "학습 진도 · 핵심 장면 4/6 · 예측 3/4 · 비교 완료 · 확인 문제 1/2". */
export function ProgressLine({
  summary,
  label,
  className,
  meterClass,
}: {
  summary: ProgressSummary;
  label?: string;
  className?: string;
  meterClass?: string;
}) {
  const { parts, total, got } = progressParts(summary);
  if (label) parts[0] = label;
  return (
    <div
      data-slot="progress"
      className={cn("flex min-w-0 flex-wrap items-center gap-2.5", className)}
    >
      <Meter total={total} got={got} className={meterClass} />
      <Label className="block whitespace-normal">
        {parts.map((part, i) => (
          <span key={part}>
            {i > 0 && " · "}
            <span className="whitespace-nowrap">{part}</span>
          </span>
        ))}
      </Label>
    </div>
  );
}

/** The learner's first answer to each recall question: { [id]: choice index }. */
export function useRecallAnswers() {
  return useState<Record<string, number>>({});
}

/** One 확인 문제: label, question, choices (the picked one stays pressed). */
export function RecallQuestionBlock({
  question,
  picked,
  onPick,
}: {
  question: RecallQuestion;
  picked?: number;
  onPick: (choice: RecallChoice, index: number) => void;
}) {
  const phone = useMediaQuery(PHONE);
  const numeric = question.choices.every((c) => /^\d+칸?$/.test(c.label));
  const entries = choiceEntries(question.choices, !phone && !numeric ? question.id : undefined);
  return (
    <div data-recall={question.id}>
      <Label>{LABELS.recall}</Label>
      <Text className="mt-1.5 mb-2 console-tight:mt-0.5 console-tight:mb-1">
        {question.question}
      </Text>
      <div className="grid">
        {entries.map(([i, choice]) => (
          <button
            key={choice.label}
            type="button"
            data-choice={i}
            aria-pressed={picked === i ? true : undefined}
            onClick={(event) => {
              const option = event.currentTarget;
              onPick(choice, i);
              if (!matchMedia(CONSOLE_QUERY).matches) return;
              // A long verdict may get a page of its own, hiding the pressed option.
              requestAnimationFrame(() => {
                const active = document.activeElement;
                if (!option.closest("[hidden]") || (active !== option && active !== document.body))
                  return;
                option
                  .closest("[data-plate=side]")
                  ?.querySelector<HTMLElement>("[data-action=recall]")
                  ?.focus({ preventScroll: true });
              });
            }}
            className={cn(
              "relative flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-small border-0 border-b border-separator-soft last:border-b-0 bg-fill-4 py-[7px] pr-7 pl-0.5 text-left text-inherit keep-all",
              "not-first:mt-1 after:absolute after:end-3 after:text-label-3 after:content-['›']",
              "hover:bg-fill-4 aria-pressed:bg-lg-selected aria-pressed:font-semibold",
              "focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-[color-mix(in_srgb,var(--control-accent)_55%,transparent)]",
              "console-tight:min-h-0 console-tight:py-1.5",
            )}
          >
            {choice.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** The verdict under a recall question, once answered. */
export function RecallWhy({
  question,
  choice,
}: {
  question: RecallQuestion;
  choice: RecallChoice;
}) {
  return (
    <Note as="p" aria-live="polite" accent={Boolean(choice.correct)} className="mt-2">
      {recallVerdict(question, choice)}
    </Note>
  );
}

/**
 * What is left at the end of a lesson, under the paged 정리 and its progress
 * line (<SceneFoot summary>) so it shows on every page: 비교, 확인 문제 and the way onward. The
 * first of them not done yet is the accent key. The 확인 문제 key turns to
 * the first unanswered question, then any missed ones. Without paging the questions
 * stand right above, and the key is left out.
 */
export function RecapActions({
  explorer,
  pager,
  recall,
  summary,
  next,
  onCompare,
}: {
  explorer: string;
  pager: PagerStore;
  recall: readonly RecallQuestion[];
  summary: ProgressSummary;
  /** The next lesson; after the last one the next experiment is linked. */
  next: { href: string; title: string } | null;
  onCompare: () => void;
}) {
  const { count } = usePagerState(pager);
  const target = next
    ? { ...next, kind: "다음 레슨" }
    : { ...nextExperiment(explorer), kind: "다음 실험" };
  const quizLeft = summary.recallRight < summary.recallTotal;
  const compareLeft = summary.compare && !summary.compared;
  return (
    <div data-slot="recap-actions" className="grid flex-none gap-2 pt-3 console-tight:pt-2">
      <div className="flex min-w-0 gap-2">
        <Button
          variant={compareLeft ? "primary" : "filled"}
          data-action="compare"
          data-conclusion=""
          className="min-w-0 flex-1"
          onClick={onCompare}
        >
          {compareLeft ? LABELS.compareEnd : `${LABELS.compareDone} ✓`}
        </Button>
        {count > 1 && recall.length > 0 && (
          <RecallKey
            onShow={(key) => pager.showKey(key)}
            recall={recall}
            summary={summary}
            primary={!compareLeft && quizLeft}
          />
        )}
      </div>
      {target.href && (
        <ButtonLink
          variant={compareLeft || quizLeft ? "filled" : "primary"}
          href={target.href}
          className="w-full"
        >
          {target.kind}: {target.title} →
        </ButtonLink>
      )}
    </div>
  );
}

/** Use the same saved results as the score, even after a reload or a method switch. */
export function RecallKey({
  recall,
  summary,
  primary,
  onShow,
}: {
  recall: readonly { id: string }[];
  summary: Pick<ProgressSummary, "recallRight" | "recallTotal" | "recallResults">;
  primary: boolean;
  onShow: (key: string) => void;
}) {
  const left = summary.recallRight < summary.recallTotal;
  const question =
    recall.find((q) => summary.recallResults[q.id] === undefined) ??
    recall.find((q) => !summary.recallResults[q.id]) ??
    recall[0];
  return (
    <Button
      variant={primary ? "primary" : "filled"}
      data-action="recall"
      className="min-w-0 flex-1"
      onClick={() => {
        onShow(`recall-${question.id}`);
        if (!matchMedia(CONSOLE_QUERY).matches) return;
        requestAnimationFrame(() => {
          const block = document.querySelector(`[data-recall="${question.id}"]`);
          const option =
            block?.querySelector<HTMLElement>("[aria-pressed=true]") ??
            block?.querySelector<HTMLElement>("[data-choice]");
          option?.focus({ preventScroll: true });
        });
      }}
    >
      {LABELS.recall} {left ? `${summary.recallRight}/${summary.recallTotal} →` : "✓"}
    </Button>
  );
}

/**
 * The 정리 blocks for a paged column: each point its own block (the first
 * under "핵심 정리"), every misconception the lesson set right, each recall
 * question and its answer note once answered.
 */
export function recapItems({
  points,
  misconceptions = [],
  recall,
  answers,
  onAnswer,
  pointClass,
}: {
  points: ReactNode[];
  misconceptions?: readonly Misconception[];
  recall: RecallQuestion[];
  answers: Record<string, number>;
  onAnswer: (question: RecallQuestion, choice: RecallChoice, index: number) => void;
  pointClass?: string;
}): PagedItem[] {
  const items: PagedItem[] = points.map((point, i) => ({
    key: `recap-point-${i}`,
    node:
      i === 0 ? (
        <div>
          <Label className="mb-1 block">{LABELS.recapPoints}</Label>
          <Text className={pointClass}>{point}</Text>
        </div>
      ) : (
        <Text className={pointClass}>{point}</Text>
      ),
  }));
  for (const item of misconceptions) {
    items.push({
      key: `recap-misconception-${item.id}`,
      note: true,
      node: <MisconceptionNote item={item} />,
    });
  }
  for (const question of recall) {
    const picked = answers[question.id];
    items.push({
      key: `recall-${question.id}`,
      node: (
        <RecallQuestionBlock
          question={question}
          picked={picked}
          onPick={(choice, index) => onAnswer(question, choice, index)}
        />
      ),
    });
    if (picked !== undefined) {
      items.push({
        key: `recall-why-${question.id}`,
        note: true,
        node: <RecallWhy question={question} choice={question.choices[picked]} />,
      });
    }
  }
  return items;
}
