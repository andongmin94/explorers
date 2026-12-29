// The records plate: the packet table, synced to playback, with the packet
// inspector opening as a second column beside it. Before playback no packet
// is shown (no result before it happens). On the console the table never
// scrolls: it opens on the newest page (or the packet being inspected).
import { useLayoutEffect, useRef } from "react";

import { Pager, usePager } from "@/components/learning/pager.tsx";
import { Records } from "@/components/shell/console.tsx";
import { PlateHead } from "@/components/shell/plate.tsx";
import { Tag } from "@/components/ui/content.tsx";
import { rowClass, Table, Td, Th } from "@/components/ui/table.tsx";
import { Index, Label } from "@/components/ui/typography.tsx";
import { cn } from "@/lib/cn.ts";
import { useFollowRows } from "@/lib/fit.ts";
import { CONSOLE_QUERY } from "@/lib/use-media-query.ts";
import type { ProtocolController, Snapshot } from "./controller.ts";
import { translate } from "./i18n.ts";
import { PacketInspector } from "./inspector.tsx";
import { getLessonPackets } from "./packets/encode.ts";
import { PACKET_COLORS } from "./simulation/network-drawing.ts";

const HEADINGS = ["NO.", "TIME", "SOURCE", "DESTINATION", "PROTOCOL", "INFO", "SIZE"];

export function ProtocolRecords({
  controller,
  snap,
}: {
  controller: ProtocolController;
  snap: Snapshot;
}) {
  const { lesson, playback, inspected } = snap;
  const packets = getLessonPackets(lesson);
  const shown = packets
    .map((packet, index) => ({ packet, index, status: playback?.packets[index] }))
    .filter(({ status }) => playback?.started && status !== "future");
  const box = useRef<HTMLDivElement>(null);
  const lastInspected = useRef<number | null>(null);
  useLayoutEffect(() => {
    const previous = lastInspected.current;
    lastInspected.current = inspected;
    if (previous === null) return;
    const closing = inspected === null && document.activeElement === document.body;
    const following =
      inspected !== null &&
      matchMedia(CONSOLE_QUERY).matches &&
      box.current?.contains(document.activeElement);
    if (!closing && !following) return;
    const row = box.current?.querySelector<HTMLElement>(
      `tr[data-packet="${inspected ?? previous}"]`,
    );
    if (row) {
      // The next packet can be on a different page. useFollowRows will fit that page below.
      row.hidden = false;
      row.focus({ preventScroll: true });
    }
  }, [inspected]);
  const pager = usePager();
  useFollowRows(box, [lesson.id, shown.length, inspected, pager], {
    pager,
    current: (body) => body.querySelector("tr[data-inspected]") ?? body.querySelector("tr:focus"),
  });

  // A new packet scrolls the (stacked) table to its end.
  useLayoutEffect(() => {
    const el = box.current;
    if (el && !matchMedia(CONSOLE_QUERY).matches)
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [shown.length]);

  const inspect = (index: number) => controller.inspect(index);

  return (
    <Records
      aria-labelledby="records-label"
      data-inspecting={inspected !== null || undefined}
      className="pe-records packets flex flex-col"
    >
      <PlateHead className="@container flex-wrap">
        <Label id="records-label">
          <Index>C</Index> {translate("PACKET FLOW")}
        </Label>
        <div
          aria-label={translate("Colour key")}
          className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-caption text-label-2 console:@max-[670px]:gap-x-2"
        >
          {(lesson.legend ?? []).map(([color, label]) =>
            color ? (
              <span key={label} className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block size-2 rounded-full"
                  style={{ background: PACKET_COLORS[color] }}
                />
                {translate(label)}
              </span>
            ) : (
              <span key={label}>{translate(label)}</span>
            ),
          )}
          <Label
            className={cn(
              "flex-none border-s border-separator ps-3.5 font-medium phone:hidden console:@max-[750px]:hidden",
              inspected !== null && "console:hidden",
            )}
          >
            행을 누르면 바이트를 봅니다
          </Label>
        </div>
        {inspected === null && (
          <Pager
            pager={pager}
            label="패킷 기록 쪽"
            className="pt-0"
            onNavigate={controller.pause}
          />
        )}
      </PlateHead>
      <div
        className={cn(
          "grid min-h-0 flex-auto grid-cols-[minmax(0,1fr)]",
          inspected !== null && "min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]",
          inspected !== null && "console:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]",
          "console:grid-rows-[minmax(0,1fr)]",
        )}
      >
        <div
          ref={box}
          className={cn(
            "pe-packet-box flex max-h-[420px] min-h-0 flex-col overflow-auto px-3.5 pt-1 pb-3.5 [scrollbar-width:thin] phone:px-3 stacked:max-h-[300px]",
            "console:m-[4px_10px_10px] console:max-h-none console:p-0",
          )}
        >
          <Table className="pe-packet-table">
            <colgroup>
              <col className="c-no" />
              <col className="c-time" />
              <col className="c-addr" />
              <col className="c-addr" />
              <col className="c-proto" />
              <col />
              <col className="c-len" />
            </colgroup>
            <thead>
              <tr>
                {HEADINGS.map((heading) => (
                  <Th key={heading}>{translate(heading)}</Th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map(({ packet, index, status }) => {
                const row = packet.row!;
                const info = translate(row.info);
                return (
                  <tr
                    key={`${lesson.id}-${index}`}
                    data-packet={index}
                    data-clickable=""
                    data-lost={status === "lost" || undefined}
                    data-inspected={index === inspected || undefined}
                    aria-current={status === "current" ? "true" : undefined}
                    tabIndex={0}
                    className={cn(
                      rowClass,
                      "pe-fade-in focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                    )}
                    onClick={() => inspect(index)}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter" && event.key !== " ") return;
                      event.preventDefault();
                      if (!event.repeat) inspect(index);
                    }}
                  >
                    <Td className="font-mono text-caption">
                      <span className="flex items-center gap-2">
                        <span
                          className="inline-block size-2 flex-none rounded-full"
                          style={{ background: PACKET_COLORS[packet.color!] }}
                        />
                        {index + 1}
                      </span>
                    </Td>
                    <Td className="font-mono text-caption">{row.time}</Td>
                    <Td className="font-mono text-caption">{row.src}</Td>
                    <Td className="font-mono text-caption">{row.dst}</Td>
                    <Td className="font-medium">{row.proto}</Td>
                    <Td title={info}>
                      {status === "lost" ? (
                        <span className="console:flex console:items-center">
                          <span className="console:truncate">{info}</span>
                          <Tag className="ms-2 h-5 shrink-0 bg-[color-mix(in_srgb,var(--pk-lost)_14%,transparent)] text-[var(--pk-lost)] console:ms-1 console:px-1.5">
                            {translate("LOST")}
                          </Tag>
                        </span>
                      ) : (
                        <span>{info}</span>
                      )}
                    </Td>
                    <Td className="font-mono text-caption">{row.len}</Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
          {shown.length === 0 && (
            <p className="pe-fade-in m-0 grid min-h-24 flex-auto place-items-center text-center text-body text-label-2">
              {translate("No packets on the wire yet.")}
            </p>
          )}
        </div>
        {inspected !== null && (
          <PacketInspector
            key={lesson.id}
            controller={controller}
            lesson={lesson}
            index={inspected}
            lost={playback?.packets[inspected] === "lost"}
          />
        )}
      </div>
    </Records>
  );
}
