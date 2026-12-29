// The control palette, in two tiers:
//   primary   — which rule (segmented control) and the transport
//               [처음] [이전] [▶ 학습 시작 ────] [다음 요청 ›]
//   secondary — the shared rows (shell/deck-secondary.tsx): seek with
//               "3 / 8 요청", then the guided switch, replay and speed.
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon, SkipBackIcon } from "lucide-react";

import { DeckSecondary, PlayRow, SeekRow } from "@/components/shell/deck-secondary.tsx";
import { Deck, Field } from "@/components/shell/console.tsx";
import { Button, ButtonGroup } from "@/components/ui/button.tsx";
import { Segment, SegmentedControl } from "@/components/ui/segmented-control.tsx";
import { Label, Muted } from "@/components/ui/typography.tsx";
import { LABELS } from "@/lib/lesson-kit.ts";
import { fix } from "./format.ts";
import type { Playback, PlaybackSnapshot } from "./playback.ts";
import type { Algorithm } from "./types.ts";

export function DiskDeck({ playback, snap }: { playback: Playback; snap: PlaybackSnapshot }) {
  const lesson = playback.lesson;
  const { index, committed, busy, n: N } = snap;
  const moving = snap.playing || (busy && !snap.paused);
  const playLabel = moving
    ? LABELS.pause
    : committed === N && !busy
      ? LABELS.replay
      : index
        ? LABELS.resume
        : LABELS.start;

  return (
    <Deck
      data-moving={moving}
      aria-label="실험 조작"
      className="console:grid console:grid-cols-[minmax(0,1fr)] console:gap-3 console-short:gap-2.5"
    >
      <Field className="w-full">
        <Label id="algorithm-label">다음 요청을 고르는 기준</Label>
        <SegmentedControl<Algorithm>
          aria-labelledby="algorithm-label"
          value={snap.algorithm}
          onValueChange={(alg) => playback.setAlgorithm(alg)}
          className="grid w-full grid-cols-2"
        >
          {lesson.algorithms.map((alg) => (
            <Segment key={alg} value={alg} data-algorithm={alg} className="group/seg px-2.5">
              {fix(lesson.names[alg]!)}{" "}
              <Muted className="font-medium group-data-pressed/seg:text-inherit">
                {lesson.ruleShort[alg]}
              </Muted>
            </Segment>
          ))}
        </SegmentedControl>
      </Field>

      <ButtonGroup toolbar aria-label="재생" className="w-full">
        <Button
          variant="plain"
          size="icon"
          data-action="reset"
          aria-label="처음으로"
          onClick={() => playback.reset()}
        >
          <SkipBackIcon aria-hidden="true" />
        </Button>
        <Button
          variant="plain"
          size="icon"
          data-action="back"
          aria-label="이전 요청"
          disabled={index === 0}
          onClick={() => playback.back()}
        >
          <ChevronLeftIcon aria-hidden="true" />
        </Button>
        <Button
          variant={playLabel === LABELS.start ? "primary" : "plain"}
          data-action="play"
          aria-label={moving ? "일시정지" : "재생"}
          className="min-w-0 flex-1 font-semibold"
          onClick={() => playback.togglePlay()}
        >
          {moving ? <PauseIcon aria-hidden="true" /> : <PlayIcon aria-hidden="true" />}
          <span>{playLabel}</span>
        </Button>
        <Button
          variant="plain"
          data-action="next"
          disabled={index === N || busy}
          onClick={() => playback.next()}
        >
          <span className="phone:beside:sr-only">다음 요청</span>
          <ChevronRightIcon aria-hidden="true" />
        </Button>
      </ButtonGroup>

      <DeckSecondary>
        <SeekRow
          readout={`${index} / ${N} 요청`}
          value={index}
          max={N}
          thumbLabel="처리한 요청 수"
          valueText={`${index} / ${N} 요청${busy ? " 처리 중" : " 완료"}`}
          onSeek={(value) => playback.jump(value)}
          replay={{
            label: `${LABELS.now} 요청 다시 보기`,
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
