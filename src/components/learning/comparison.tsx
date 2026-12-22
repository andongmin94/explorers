// 비교 (docs/DESIGN.md → Learning model): the same input run with the other
// method, side by side. Every explorer's comparison has the same frame: the
// head "C 두 방식 비교 · 같은 입력 · 다른 방식", the question, what the
// comparison shows in one line, then the explorer's body; and the same
// actions, in the same places: 갈림길로 돌아가기 (where the lesson has one) on
// the left, the other method and 계속 살펴보기 on the right.
import { ArrowRightIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button.tsx";
import { Note } from "@/components/ui/content.tsx";
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetFoot,
  SheetHead,
  SheetSection,
  SheetTitle,
} from "@/components/ui/sheet.tsx";
import { Index, Label, Title } from "@/components/ui/typography.tsx";
import { cn } from "@/lib/cn.ts";
import { LABELS } from "@/lib/lesson-kit.ts";

export { SheetSection };

export function ComparisonSheet({
  open,
  onOpenChange,
  eyebrow = `${LABELS.compare} · ${LABELS.compareSub}`,
  title,
  conclusion,
  otherLabel,
  onTryOther,
  onFork,
  children,
  className,
  bodyClassName,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  eyebrow?: ReactNode;
  title: ReactNode;
  /** What the two runs show, in one line. */
  conclusion: ReactNode;
  /** "FCFS로 다시 보기": the other method, with its particle. */
  otherLabel?: ReactNode;
  onTryOther?: () => void;
  /** Back to the moment the two runs part. */
  onFork?: () => void;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        aria-labelledby="comparison-title"
        className={cn(
          "reading-size [--text-caption:13px] console:w-[min(820px,calc(100vw-48px))]",
          className,
        )}
      >
        <SheetHead>
          <Label>
            <Index>C</Index> {eyebrow}
          </Label>
        </SheetHead>
        <div className="flex min-h-0 flex-auto flex-col">
          <SheetBody className={bodyClassName}>
            <SheetSection>
              <SheetTitle render={<Title id="comparison-title" className="mt-1 keep-all" />}>
                {title}
              </SheetTitle>
              <Note as="p" accent data-slot="conclusion" className="mt-2.5 text-body font-semibold">
                {conclusion}
              </Note>
            </SheetSection>
            {children}
          </SheetBody>
          {/* On a phone the other method takes a row; the two that lead back share the next. */}
          <SheetFoot className="phone:grid phone:grid-cols-2 phone:[&>:only-child]:col-span-full">
            {onFork && (
              <Button variant="filled" data-action="fork" className="wide:me-auto" onClick={onFork}>
                {LABELS.backToFork}
              </Button>
            )}
            {otherLabel && (
              <Button
                variant="filled"
                data-action="try-other"
                className="phone:-order-1 phone:col-span-full"
                onClick={onTryOther}
              >
                {otherLabel} <ArrowRightIcon aria-hidden="true" />
              </Button>
            )}
            <SheetClose render={<Button variant="primary" data-action="close-dialog" />}>
              계속 살펴보기
            </SheetClose>
          </SheetFoot>
        </div>
      </SheetContent>
    </Sheet>
  );
}
