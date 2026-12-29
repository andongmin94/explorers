// The control palette, in two tiers:
//   primary   condition (policy or frame count) as a full-width segmented
//             control, then the transport — reset · back · play · next access
//   secondary a quieter group under a hairline: where you are (seek slider
//             with "3 / 10 접근"), then the guided switch, replay and speed
// The access keypad repeats the frame record's header row, so the console
// leaves it out (the accesses stay clickable there, on the slider and with
// the arrow keys); stacked and on phones it is a row of keys.
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon, SkipBackIcon } from "lucide-react";

import { DeckSecondary, PlayRow, SeekRow } from "@/components/shell/deck-secondary.tsx";
import { Deck, Field } from "@/components/shell/console.tsx";
import { Button, ButtonGroup } from "@/components/ui/button.tsx";
import { Segment, SegmentedControl } from "@/components/ui/segmented-control.tsx";
import { Label, Muted } from "@/components/ui/typography.tsx";
import { cn } from "@/lib/cn.ts";
import { LABELS } from "@/lib/lesson-kit.ts";
import type { Playback, PlaybackSnapshot } from "./playback.ts";
import { pageColor } from "./scene.ts";

export function MemoryDeck({ playback, snap }: { playback: Playback; snap: PlaybackSnapshot }) {
  const lesson = playback.lesson;
  const total = playback.total;
  const { index, busy, committed } = snap;
  const moving = snap.playing || (busy && !snap.motionPaused);
  const playLabel = moving
    ? LABELS.pause
    : index === total && !busy
      ? LABELS.replay
      : index === 0
        ? LABELS.start
        : LABELS.resume;
  const PlayGlyph = moving ? PauseIcon : PlayIcon;

  return (
    <Deck
      data-moving={moving}
      aria-label="조작"
      className="console:grid console:grid-cols-[minmax(0,1fr)] console:gap-2.5 console-short:gap-2"
    >
      {/* Primary: what runs and the transport. */}
      <Field className="w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 phone:grid-cols-1">
        <Label id="mode-label" className="text-control font-semibold">
          {lesson.modeLabel}
        </Label>
        <SegmentedControl
          aria-labelledby="mode-label"
          value={snap.mode.id}
          onValueChange={(id) => void playback.setMode(id)}
          className="grid w-full"
        >
          {lesson.modes.map((m) => (
            <Segment key={m.id} value={m.id} data-mode={m.id} className="min-h-7">
              {m.label}
            </Segment>
          ))}
        </SegmentedControl>
      </Field>

      <Field className="phone:w-full beside:w-full console:hidden">
        <Label>
          접근 순서 <Muted>· 눌러서 이동</Muted>
        </Label>
        <div
          // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a row of keys, like a segmented control
          role="group"
          aria-label={`접근 순서 ${total}회`}
          className="grid auto-cols-[minmax(30px,1fr)] grid-flow-col rounded-full p-[3px] capsule phone:w-full phone:auto-cols-[minmax(0,1fr)] beside:w-full beside:auto-cols-[minmax(0,1fr)]"
        >
          {lesson.references.map((page, i) => (
            <button
              key={i}
              type="button"
              data-seek={i + 1}
              aria-pressed={i + 1 === index}
              aria-label={`${i + 1}번째, 페이지 ${page} 접근 후로 이동`}
              style={{ "--pg": pageColor(page) } as React.CSSProperties}
              onClick={() => void playback.seek(i + 1)}
              className={cn(
                "flex min-h-[42px] cursor-pointer flex-col items-center justify-center rounded-full border-0 bg-transparent px-1 py-[2px] leading-[1.15] phone:px-0 beside:px-0",
                "hover:not-aria-pressed:bg-glass-hover aria-pressed:bg-sel focus-visible:ring-focus",
                "relative not-first:before:absolute not-first:before:top-1/2 not-first:before:left-0 not-first:before:-mt-[7px] not-first:before:h-3.5 not-first:before:w-px not-first:before:bg-capsule-divider not-first:before:content-[''] aria-pressed:before:opacity-0 [[aria-pressed=true]+&]:before:opacity-0",
              )}
            >
              <small className="font-sans text-caption font-medium text-label-2 tabular-nums">
                {i + 1}
              </small>
              <b
                className={cn(
                  "font-sans text-control font-bold",
                  i < committed
                    ? "text-[var(--pg)]"
                    : "text-[color-mix(in_srgb,var(--pg)_50%,var(--label-2))]",
                )}
              >
                {page}
              </b>
            </button>
          ))}
        </div>
      </Field>

      <ButtonGroup
        toolbar
        aria-label="재생"
        className="w-full [&>[data-slot=toolbar-button]]:min-h-8 phone:[&>[data-slot=toolbar-button]]:min-h-[42px]"
      >
        <Button
          variant="plain"
          size="icon"
          data-action="reset"
          aria-label="처음으로"
          title="처음으로 (R)"
          className="size-8"
          onClick={() => void playback.reset()}
        >
          <SkipBackIcon aria-hidden="true" />
        </Button>
        <Button
          variant="plain"
          size="icon"
          data-action="back"
          aria-label="이전 접근"
          title="이전 접근 (←)"
          className="size-8"
          disabled={index === 0}
          onClick={() => void playback.back()}
        >
          <ChevronLeftIcon aria-hidden="true" />
        </Button>
        <Button
          variant={playLabel === LABELS.start ? "primary" : "plain"}
          data-action="play"
          aria-label={moving ? LABELS.pause : "재생"}
          title="재생·정지 (Space)"
          className="min-w-0 flex-1 font-semibold"
          onClick={() => void playback.togglePlay()}
        >
          <PlayGlyph aria-hidden="true" />
          <span>{playLabel}</span>
        </Button>
        <Button
          variant="plain"
          data-action="next"
          title="다음 접근 (→)"
          disabled={busy || index === total}
          onClick={() => void playback.nextAccess()}
        >
          <span className="phone:beside:sr-only">다음 접근</span>
          <ChevronRightIcon aria-hidden="true" />
        </Button>
      </ButtonGroup>

      <DeckSecondary>
        <SeekRow
          readout={`${index} / ${total} 접근`}
          value={index}
          max={total}
          thumbLabel="처리한 페이지 접근 수"
          valueText={`${index}번의 페이지 접근, 전체 ${total}번`}
          onSeek={(value) => void playback.seek(value)}
          replay={{
            label: "이번 접근 다시 보기",
            disabled: index === 0 || busy,
            onClick: () => void playback.replay(),
          }}
        />
        <PlayRow
          guided={snap.guided}
          onGuided={(on) => playback.setGuided(on)}
          speed={snap.speed}
          onSpeed={(speed) => playback.setSpeed(speed)}
        />
      </DeckSecondary>
    </Deck>
  );
}
