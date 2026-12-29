// The control palette, in two tiers:
//   primary   — the transport [처음] [이전] [▶ 학습 시작 ────] [다음 사건 ›]
//   secondary — the shared rows (shell/deck-secondary.tsx): seek with
//               "03 / 06 사건", the guided switch, replay and speed, then the hint.
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon, SkipBackIcon } from "lucide-react";

import { DeckSecondary, PlayRow, SeekRow } from "@/components/shell/deck-secondary.tsx";
import { Deck } from "@/components/shell/console.tsx";
import { Button, ButtonGroup } from "@/components/ui/button.tsx";
import { LABELS } from "@/lib/lesson-kit.ts";
import { pad } from "./format.ts";
import type { Playback, PlaybackSnapshot } from "./playback.ts";

export function GitDeck({ playback, snap }: { playback: Playback; snap: PlaybackSnapshot }) {
  const lesson = playback.lesson;
  const { index, busy, paused, playing, completed } = snap;
  const last = snap.run.steps.length - 1;
  const moving = playing || (busy && !paused);
  const atGate = index === playback.gate && !busy;
  const gated = atGate && !snap.choice;
  let label: string = index ? LABELS.resume : LABELS.start;
  if (moving) label = LABELS.pause;
  else if (gated) label = "해결안 선택";
  else if (completed === last) label = LABELS.replay;
  const hint = gated
    ? "‘해결안 선택’을 눌러 파일에 남길 제목을 고르세요."
    : atGate
      ? `선택한 해결안 · ${lesson.variants.find((v) => v.id === snap.choice)?.label}`
      : busy
        ? paused
          ? "이동과 상태를 함께 멈췄습니다."
          : "스냅샷과 브랜치 표지의 이동을 보세요."
        : index === last
          ? lesson.gate
            ? "병합 커밋 C3의 두 부모를 확인하세요."
            : `‘${lesson.compareLabel}’에서 다른 방식과 견주어 보세요.`
          : "다음 사건을 실행하거나 기록에서 바로 이동하세요.";

  return (
    <Deck aria-label="재생 조작" data-moving={moving} className="console:gap-y-3">
      <ButtonGroup toolbar aria-label="재생" className="w-full basis-full">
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
          aria-label="이전 사건"
          disabled={index === 0}
          onClick={() => playback.jump(index - 1)}
        >
          <ChevronLeftIcon aria-hidden="true" />
        </Button>
        <Button
          variant={label === LABELS.start ? "primary" : "plain"}
          data-action="play"
          aria-label={label}
          className="min-w-0 flex-1 font-semibold"
          onClick={() => playback.togglePlay()}
        >
          {moving ? <PauseIcon aria-hidden="true" /> : <PlayIcon aria-hidden="true" />}
          <span>{label}</span>
        </Button>
        <Button
          variant="plain"
          data-action="next"
          disabled={index === last || busy || gated}
          onClick={() => playback.next()}
        >
          <span className="phone:beside:sr-only">다음 사건</span>
          <ChevronRightIcon aria-hidden="true" />
        </Button>
      </ButtonGroup>

      <DeckSecondary>
        <SeekRow
          readout={`${pad(index)} / ${pad(last)} 사건`}
          value={index}
          max={last}
          thumbLabel="현재 사건"
          valueText={`${index} / ${last} 사건${busy ? " 처리 중" : ""}`}
          onSeek={(value) => playback.jump(value)}
          replay={{
            label: "이번 사건 다시 보기",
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
        <p
          id="playback-hint"
          className="m-0 text-caption leading-[1.45] text-vlabel-2 keep-all text-pretty"
        >
          {hint}
        </p>
      </DeckSecondary>
    </Deck>
  );
}
