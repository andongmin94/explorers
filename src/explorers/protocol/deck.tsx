// The deck: every playback control. Primary: the transport (reset · previous
// step · play · next step · next event). Secondary, the shared rows
// (shell/deck-secondary.tsx): the seek slider over the lesson's steps
// (0 = overview) with where it is, then the guided switch and the speed.
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  SkipBackIcon,
  SkipForwardIcon,
} from "lucide-react";

import { DeckSecondary, PlayRow, SeekRow } from "@/components/shell/deck-secondary.tsx";
import { Deck } from "@/components/shell/console.tsx";
import { Button, ButtonGroup } from "@/components/ui/button.tsx";
import { LABELS } from "@/lib/lesson-kit.ts";
import { type ProtocolController, type Snapshot } from "./controller.ts";
import { translate } from "./i18n.ts";

export function ProtocolDeck({
  controller,
  snap,
}: {
  controller: ProtocolController;
  snap: Snapshot;
}) {
  const { lesson } = snap;
  const playback = snap.playback;
  const started = Boolean(playback?.started);
  const done = Boolean(playback?.done);
  const playing = Boolean(playback?.playing);
  const label = playing
    ? LABELS.pause
    : done
      ? LABELS.replay
      : started
        ? LABELS.resume
        : LABELS.start;
  const Glyph = playing ? PauseIcon : done ? RotateCcwIcon : PlayIcon;
  const max = lesson.steps.length;
  const value = started ? (done ? max : playback!.activeStep + 1) : 0;
  const nextDisabled = started && (done || playback!.activeStep >= lesson.steps.length - 1);

  return (
    <Deck aria-label="재생 조작" data-moving={playing} className="items-start console:gap-y-2.5">
      <ButtonGroup toolbar aria-label="재생" className="w-full flex-[1_1_100%]">
        <Button
          variant="plain"
          size="icon"
          data-action="reset"
          aria-label={translate("Reset")}
          title="처음으로 (R)"
          onClick={() => controller.resetLesson()}
        >
          <SkipBackIcon aria-hidden="true" />
        </Button>
        <Button
          variant="plain"
          size="icon"
          data-action="prev"
          aria-label={translate("Previous step")}
          title={translate("Previous step (←)")}
          disabled={!started}
          onClick={controller.previous}
        >
          <ChevronLeftIcon aria-hidden="true" />
        </Button>
        <Button
          variant={label === LABELS.start ? "primary" : "plain"}
          data-action="toggle"
          data-label={label}
          title={translate("Play / pause (Space)")}
          className="min-w-0 flex-1"
          onClick={controller.toggle}
        >
          <Glyph aria-hidden="true" />
          <span>{label}</span>
        </Button>
        <Button
          variant="plain"
          data-action="next"
          aria-label="다음 단계"
          title="다음 단계 (→)"
          disabled={nextDisabled}
          onClick={controller.next}
        >
          {/* Below 375px the words leave the play key too little room. */}
          <span className="max-[374px]:sr-only">단계</span>
          <ChevronRightIcon aria-hidden="true" />
        </Button>
        <Button
          variant="plain"
          data-action="step"
          aria-label="다음 사건"
          title="다음 사건 하나만 진행"
          disabled={done}
          onClick={controller.stepEvent}
        >
          <span className="max-[374px]:sr-only">사건</span>
          <SkipForwardIcon aria-hidden="true" />
        </Button>
      </ButtonGroup>
      <DeckSecondary>
        <SeekRow
          label="단계"
          readout={value === 0 ? "개요" : `${Math.min(value, max)} / ${max} 단계`}
          value={value}
          max={max}
          thumbLabel="단계 이동"
          valueText={value === 0 ? translate("OVERVIEW") : `${Math.min(value, max)}단계 / ${max}`}
          onSeek={(next) => controller.seek(next)}
          isolateKeys
        />
        <PlayRow
          guided={snap.guided}
          onGuided={(on) => controller.setGuided(on)}
          guidedTitle="예측이 있는 패킷 앞과 끝에서 멈춥니다"
          speed={snap.speed}
          onSpeed={(speed) => controller.setSpeed(speed)}
        />
      </DeckSecondary>
    </Deck>
  );
}
