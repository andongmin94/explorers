// 예측 (docs/DESIGN.md → Learning model): a sheet opened just before a
// decision, docked beside the scene so the learner can read the answer's
// evidence there. While it is open nothing on screen gives the answer away; each
// option has its own why; answering never gates progress. The explorer
// fills the body (context, choices, follow-ups); this file gives the frame
// and the parts every prediction shares.
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

import { Button } from "@/components/ui/button.tsx";
import { Note, Tag } from "@/components/ui/content.tsx";
import { Sheet, SheetBody, SheetContent, SheetFoot, SheetHead } from "@/components/ui/sheet.tsx";

export { SheetSection } from "@/components/ui/sheet.tsx";
import { Heading, Index, Label } from "@/components/ui/typography.tsx";
import { cn } from "@/lib/cn.ts";
import { LABELS } from "@/lib/lesson-kit.ts";
import { useDock } from "@/lib/use-dock.ts";
import { CONSOLE_QUERY } from "@/lib/use-media-query.ts";

/** The docked sheet: the scene stays in full view beside (or above) it. */
export function PredictionContent({
  className,
  style,
  ...props
}: Omit<React.ComponentProps<typeof SheetContent>, "style"> & { style?: React.CSSProperties }) {
  const dock = useDock(true);
  return (
    <SheetContent
      aria-labelledby="prediction-title"
      initialFocus={() =>
        matchMedia(CONSOLE_QUERY).matches
          ? document.querySelector<HTMLElement>('[role="dialog"] [data-answer]')
          : true
      }
      overlayClassName="bg-transparent backdrop-blur-none"
      className={cn(
        "reading-size @container",
        !dock &&
          "top-auto bottom-2 max-h-[56dvh] w-[min(720px,calc(100vw-16px))] translate-y-0 phone:[--reading:14px]",
        className,
      )}
      style={{ ...dock, ...style }}
      {...props}
    />
  );
}

/** The sheet: "? 예측" head, the body, and "실제로 확인 →" once answered. */
export function PredictionSheet({
  open,
  onOpenChange,
  revealed,
  onReveal,
  children,
  bodyClassName,
  ...props
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Show the "실제로 확인 →" key (after the last answer). */
  revealed: boolean;
  onReveal: () => void;
  children: ReactNode;
  bodyClassName?: string;
} & Omit<React.ComponentProps<typeof PredictionContent>, "children">) {
  const reveal = useRef<HTMLButtonElement>(null);
  // The reveal key takes focus once it appears, so Enter plays the answer.
  useEffect(() => {
    if (revealed) reveal.current?.focus({ preventScroll: true });
  }, [revealed]);
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <PredictionContent {...props}>
        <SheetHead>
          <Label>
            <Index>?</Index> {LABELS.predictTitle}
          </Label>
        </SheetHead>
        <div className="flex min-h-0 flex-auto flex-col">
          <SheetBody className={bodyClassName}>{children}</SheetBody>
          {revealed && (
            <SheetFoot>
              <Button ref={reveal} variant="primary" data-action="quiz-continue" onClick={onReveal}>
                {LABELS.reveal}
              </Button>
            </SheetFoot>
          )}
        </div>
      </PredictionContent>
    </Sheet>
  );
}

/** A choice key; after the answer the right one says 정답 and the picked one 내 선택. */
export function ChoiceKey({
  mark,
  answered,
  className,
  children,
  ...props
}: React.ComponentProps<typeof Button> & {
  mark?: "correct" | "picked" | null;
  answered?: boolean;
}) {
  return (
    <Button
      variant="filled"
      aria-disabled={answered || undefined}
      disabled={answered && !mark}
      className={cn(
        "justify-start text-left font-medium whitespace-normal [--lq-button-font:14px]",
        className,
      )}
      {...props}
    >
      {children}
      {mark && <Tag className="ms-auto">{mark === "correct" ? "정답" : "내 선택"}</Tag>}
    </Button>
  );
}

/** The verdict after an answer: "맞았습니다." / "정답은 X입니다." with the why. */
export function Feedback({
  correct,
  heading,
  children,
}: {
  correct: boolean;
  heading?: ReactNode;
  children: ReactNode;
}) {
  const note = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    // The sheet's body scrolls independently of the fixed action below it.
    note.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, []);
  return (
    <Note ref={note} accent={correct} className="[&_p]:m-0 [&_p+p]:mt-1.5">
      <div>
        {heading && <Heading>{heading}</Heading>}
        {children}
      </div>
    </Note>
  );
}
