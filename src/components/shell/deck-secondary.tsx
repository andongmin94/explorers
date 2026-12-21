// The quieter half of every deck, under a hairline, laid out the same in all
// six explorers:
//   [진행] ────●──────────── 3 / 8 요청
//   (●) 핵심 장면에서 멈추기            [↻] [0.5× 1× 2×]
// The seek row names where the run is; the second row holds how it plays.
import { RotateCcwIcon } from "lucide-react";

import { Button } from "@/components/ui/button.tsx";
import { Segment, SegmentedControl } from "@/components/ui/segmented-control.tsx";
import { Slider } from "@/components/ui/slider.tsx";
import { Switch } from "@/components/ui/switch.tsx";
import { Label } from "@/components/ui/typography.tsx";
import { cn } from "@/lib/cn.ts";
import { LABELS } from "@/lib/lesson-kit.ts";

export const SPEEDS = [0.5, 1, 2] as const;

export function DeckSecondary({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-deck="secondary"
      className={cn(
        "grid w-full min-w-0 basis-full gap-2 border-t border-separator-soft pt-2.5 console-short:gap-1.5 console-short:pt-2",
        className,
      )}
      {...props}
    />
  );
}

export function SeekRow({
  label = "진행",
  readout,
  value,
  max,
  thumbLabel,
  valueText,
  onSeek,
  id = "seek",
  isolateKeys = false,
}: {
  label?: string;
  /** Where the run is, e.g. "3 / 8 요청". */
  readout: React.ReactNode;
  value: number;
  max: number;
  thumbLabel: string;
  valueText: string;
  onSeek: (value: number) => void;
  id?: string;
  /** Keep the slider's arrow keys from also reaching the page's shortcuts. */
  isolateKeys?: boolean;
}) {
  const stop = isolateKeys
    ? {
        onKeyDown: (e: React.KeyboardEvent) => e.stopPropagation(),
        onKeyUp: (e: React.KeyboardEvent) => e.stopPropagation(),
      }
    : {};
  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- only stops key propagation from the slider
    <div
      className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5"
      {...stop}
    >
      <Label id={`${id}-label`}>{label}</Label>
      <Slider
        id={id}
        min={0}
        max={max}
        step={1}
        value={value}
        thumbLabel={thumbLabel}
        thumbProps={{ "aria-valuetext": valueText }}
        onValueChange={(next) => onSeek(next as number)}
      />
      <Label id={`${id}-value`} className="min-w-[60px] justify-end tabular-nums">
        {readout}
      </Label>
    </div>
  );
}

export function PlayRow({
  guided,
  onGuided,
  guidedTitle,
  replay,
  speed,
  speeds = SPEEDS,
  onSpeed,
}: {
  guided: boolean;
  onGuided: (on: boolean) => void;
  guidedTitle?: string;
  /** Plays the current step again; left out where a step has nothing to replay. */
  replay?: { label: string; disabled: boolean; onClick: () => void };
  speed: number;
  speeds?: readonly number[];
  onSpeed: (speed: number) => void;
}) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
      <Switch
        data-action="guided"
        title={guidedTitle}
        checked={guided}
        onCheckedChange={onGuided}
        className="text-caption"
      >
        {LABELS.guided}
      </Switch>
      <div className="ms-auto flex items-center gap-1.5">
        {replay && (
          <Button
            variant="plain"
            size="icon-sm"
            data-action="replay"
            aria-label={replay.label}
            title={replay.label}
            disabled={replay.disabled}
            onClick={replay.onClick}
            className="rounded-full! capsule!"
          >
            <RotateCcwIcon aria-hidden="true" />
          </Button>
        )}
        <SegmentedControl
          aria-label="재생 속도"
          data-action="speed"
          value={String(speed)}
          onValueChange={(value) => onSpeed(Number(value))}
        >
          {speeds.map((s) => (
            <Segment
              key={s}
              value={String(s)}
              data-speed={s}
              aria-label={`${s}배속`}
              className="min-h-[22px] px-2 text-caption tabular-nums phone:min-h-9"
            >
              {s}×
            </Segment>
          ))}
        </SegmentedControl>
      </div>
    </div>
  );
}
