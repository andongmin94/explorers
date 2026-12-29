// The control palette. Primary: the lesson's two methods and the transport
// (reset · back · play · next). Secondary, under a hairline and quieter:
// the seek slider with where the run is, the guided switch and the small
// replay · speed keys.
import { SkipBackIcon, ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from "lucide-react";

import { DeckSecondary, PlayRow, SeekRow } from "@/components/shell/deck-secondary.tsx";
import { Deck, Field } from "@/components/shell/console.tsx";
import { Button, ButtonGroup } from "@/components/ui/button.tsx";
import { Segment, SegmentedControl } from "@/components/ui/segmented-control.tsx";
import { Label } from "@/components/ui/typography.tsx";
import { LABELS } from "@/lib/lesson-kit.ts";
import type { TxPage } from "./page.ts";
import type { Player, PlayerSnapshot } from "./player.ts";

export function TxDeck({
  page,
  player,
  snap,
}: {
  page: TxPage;
  player: Player;
  snap: PlayerSnapshot;
}) {
  const moving = snap.playing || (snap.busy && !snap.paused);
  const playLabel = moving
    ? LABELS.pause
    : snap.done === snap.last && !snap.busy
      ? LABELS.replay
      : snap.index === 0
        ? LABELS.start
        : LABELS.resume;

  return (
    <Deck
      data-moving={moving}
      aria-label="재생 조작"
      className="console:grid console:grid-cols-[minmax(0,1fr)] console:items-center console:gap-y-3 console-short:gap-y-2.5"
    >
      <Field className="phone:w-full">
        <Label id="mode-label">{page.modeField}</Label>
        <SegmentedControl
          aria-label={page.modeAria}
          value={snap.mode}
          onValueChange={(mode) => player.setMode(mode)}
          className="phone:grid phone:w-full console:grid console:w-full console:grid-cols-2"
        >
          {page.modes.map((m) => (
            <Segment
              key={m}
              value={m}
              {...{ [`data-${page.modeAttr}`]: m }}
              className="console:px-2"
            >
              {page.modeLabels[m]}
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
          title="처음으로 (R)"
          onClick={() => void player.jump(0)}
        >
          <SkipBackIcon aria-hidden="true" />
        </Button>
        <Button
          variant="plain"
          size="icon"
          data-action="back"
          aria-label="이전 사건"
          title="이전 사건 (←)"
          disabled={snap.index === 0}
          onClick={() => void player.jump(snap.index - 1)}
        >
          <ChevronLeftIcon aria-hidden="true" />
        </Button>
        <Button
          variant={playLabel === LABELS.start ? "primary" : "plain"}
          data-action="play"
          aria-label={moving ? "일시정지" : "재생"}
          className="min-w-0 flex-1"
          onClick={() => player.play()}
        >
          {moving ? <PauseIcon aria-hidden="true" /> : <PlayIcon aria-hidden="true" />}
          <span>{playLabel}</span>
        </Button>
        <Button
          variant="plain"
          data-action="next"
          disabled={snap.index === snap.last || snap.busy}
          onClick={() => void player.next()}
        >
          <span className="phone:beside:sr-only">다음 사건</span>
          <ChevronRightIcon aria-hidden="true" />
        </Button>
      </ButtonGroup>

      <DeckSecondary>
        <SeekRow
          readout={`${snap.index} / ${snap.last} 사건`}
          value={snap.index}
          max={snap.last}
          thumbLabel="처리한 사건 수"
          valueText={`${snap.index} / ${snap.last}번째 사건${snap.busy ? " 처리 중" : " 처리 완료"}`}
          onSeek={(value) => void player.jump(value)}
          replay={{
            label: "이번 사건 다시 보기",
            disabled: snap.index === 0 || snap.busy,
            onClick: () => void player.replay(),
          }}
        />
        <PlayRow
          guided={snap.guided}
          onGuided={(on) => player.setGuided(on)}
          speed={snap.speed}
          onSpeed={(speed) => player.setSpeed(speed)}
        />
      </DeckSecondary>
    </Deck>
  );
}
