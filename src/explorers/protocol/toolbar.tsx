// The window toolbar: the shared switcher and theme toggle, the "프로토콜"
// drawer key, the lesson being learned, the OSI layer (name and a 7-cell
// meter) and learning progress (a percentage and a bar; the rail shows each
// protocol's own status). Built
// from the shared parts because the shared <Toolbar> has no slot for the two
// contexts that sit beside the lesson title (vanilla .hw-context).
import { CheckIcon, Link2Icon, MenuIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { useRail, useRailButton } from "@/components/shell/page.tsx";
import { ExplorerSwitcher, ThemeToggle, ToolbarKey } from "@/components/shell/toolbar.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Label } from "@/components/ui/typography.tsx";
import { cn } from "@/lib/cn.ts";
import type { ProtocolController } from "./controller.ts";
import { translate } from "./i18n.ts";
import { protocolCatalog } from "./lessons/catalog.ts";
import { getLessonCompletion, getLessonStatus } from "./progress.ts";
import type { Lesson } from "./types.ts";

const OSI_LAYER_NAMES = [
  "Physical",
  "Data Link",
  "Network",
  "Transport",
  "Session",
  "Presentation",
  "Application",
];

/** The drawer key (the shared one is internal to <Toolbar>): "프로토콜" below 1280px. */
function RailKey() {
  const rail = useRail();
  const button = useRailButton();
  return (
    <Button
      ref={button}
      size="toolbar"
      className="flex-none gap-1.5 rail-column:hidden phone:w-[42px] phone:[--lq-button-pad:0px] phone:[&_.lq-button-state>span]:sr-only"
      aria-expanded={rail.open}
      aria-controls="lessons"
      onClick={() => rail.setOpen(!rail.open)}
    >
      <MenuIcon aria-hidden="true" />
      <span>프로토콜</span>
    </Button>
  );
}

/** A labelled context beside the title: value on top, label under it. */
function Context({
  label,
  className,
  children,
}: {
  label: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-none flex-col-reverse justify-center gap-px ps-1 stacked:hidden",
        className,
      )}
    >
      <Label className="leading-[15px] font-medium whitespace-nowrap">{label}</Label>
      {children}
    </div>
  );
}

function CopyLink({ controller }: { controller: ProtocolController }) {
  const [result, setResult] = useState<"copied" | "denied">();
  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(undefined), 2400);
    return () => clearTimeout(timer);
  }, [result]);

  async function copy() {
    if (controller.playback?.playing) controller.pause();
    controller.syncLink();
    try {
      await navigator.clipboard.writeText(location.href);
      setResult("copied");
    } catch {
      setResult("denied");
    }
  }

  return (
    <div className="relative phone:hidden">
      <ToolbarKey
        data-action="copy-link"
        aria-label="현재 위치 링크 복사"
        title="재생을 멈추고 현재 위치 링크 복사"
        onClick={copy}
      >
        {result === "copied" ? <CheckIcon aria-hidden="true" /> : <Link2Icon aria-hidden="true" />}
        <span>{result === "copied" ? "복사 완료" : "링크 복사"}</span>
      </ToolbarKey>
      <output
        className={
          result === "denied"
            ? "pointer-events-none absolute end-0 top-full mt-1 rounded-lg bg-label px-3 py-2 text-caption whitespace-nowrap text-window shadow-sm"
            : "sr-only"
        }
      >
        {result === "denied"
          ? "주소창에서 링크를 복사하세요"
          : result === "copied" && "현재 위치 링크를 복사했습니다"}
      </output>
    </div>
  );
}

export function ProtocolToolbar({
  lesson,
  progressVersion,
  controller,
}: {
  lesson: Lesson;
  progressVersion: number;
  controller: ProtocolController;
}) {
  const layerName = translate(OSI_LAYER_NAMES[lesson.layer - 1]);
  const progress = protocolCatalog.map((protocol) => {
    const entry = protocol;
    return {
      id: protocol.id,
      name: protocol.name,
      value: getLessonCompletion(entry),
      status: getLessonStatus(entry),
    };
  });
  const percent = Math.round(
    (progress.reduce((sum, item) => sum + item.value, 0) / progress.length) * 100,
  );
  const done = progress.filter((item) => item.status === "done").length;
  const active = progress.filter((item) => item.status === "progress").length;
  return (
    <header
      data-progress-version={progressVersion}
      className={cn(
        "relative z-[3] mx-auto mb-3 flex min-h-[var(--toolbar-h)] max-w-[1680px] items-center gap-2.5",
        "console:m-0 console:mb-[var(--console-gap)] console:h-[var(--toolbar-h)] console:max-w-none console:flex-none console:py-1.5",
        "phone:mb-2 phone:min-h-0 phone:flex-nowrap phone:gap-2",
      )}
    >
      <RailKey />
      <ExplorerSwitcher current="protocol" caption="인터넷 작동 원리 배우기" />
      <Context
        label={translate("NOW LEARNING")}
        className="min-w-0 flex-[0_1_auto] phone:hidden stacked:flex"
      >
        <strong className="truncate font-display text-headline leading-[18px] font-bold">
          {lesson.name} · {translate(lesson.title)}
        </strong>
      </Context>
      <Context label={translate("OSI LAYER")} className="ps-4">
        <span className="flex h-[18px] items-center gap-2">
          <strong className="text-control leading-[18px] font-semibold whitespace-nowrap">
            L{lesson.layer} {layerName}
          </strong>
          {/* Seven cells, layer 1 to 7: where this lesson sits in the stack. */}
          <span
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a row of cells, read as one image
            role="img"
            aria-label={translate("Layer {n}: {name}", { n: lesson.layer, name: layerName })}
            className="flex items-center gap-[2px] drawer:hidden"
          >
            {OSI_LAYER_NAMES.map((name, index) => (
              <span
                key={name}
                title={translate("Layer {n}: {name}", { n: index + 1, name: translate(name) })}
                className={cn(
                  "h-1.5 w-2 rounded-[2px] bg-fill-1",
                  index + 1 === lesson.layer && "bg-accent",
                )}
              />
            ))}
          </span>
        </span>
      </Context>
      <Context
        className="ps-4"
        label={
          <span>
            {`${translate("LEARNING PROGRESS")} · ${done}/${protocolCatalog.length} 완료`}
            {active > 0 && (
              <span className="hidden min-[1440px]:inline">{` · ${active} 진행 중`}</span>
            )}
          </span>
        }
      >
        <span className="flex h-[18px] items-center gap-2">
          <strong className="min-w-[4ch] text-control leading-[18px] font-semibold tabular-nums">
            {percent}%
          </strong>
          <span
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a styled bar; a native <progress> cannot take the glass tokens
            role="progressbar"
            aria-label={translate("LEARNING PROGRESS")}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-valuetext={translate("{pct}% complete", { pct: percent })}
            className="h-1.5 w-[72px] overflow-hidden rounded-full bg-fill-1"
          >
            <span
              className="block h-full rounded-full bg-accent transition-[width] duration-300"
              style={{ width: `${percent}%` }}
            />
          </span>
        </span>
      </Context>
      <div className="ms-auto flex flex-none items-center gap-2 phone:gap-1.5">
        <CopyLink controller={controller} />
        <ThemeToggle explorer="protocol" />
      </div>
    </header>
  );
}
