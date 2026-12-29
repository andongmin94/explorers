import { departedPackets, type Departure } from "./simulation/player.ts";
import type { SequencePosition } from "./simulation/sequence.ts";
import type { Lesson, PacketFlight, ViewMode } from "./types.ts";

export interface FlightFrame {
  view: ViewMode;
  flight: PacketFlight;
  sequence?: SequencePosition;
}

// Keep the full precision of the animation clocks. Each group is a list of
// numbers, with -1 for a finished clock. No packet contents or learning history.
export function encodeFrame(lesson: string, { view, flight, sequence }: FlightFrame) {
  const { camera, gap, mode, packets } = flight;
  const move = camera?.move;
  return [
    [lesson, flight.event, view, mode, ...(flight.singleEvent ? ["once"] : [])],
    [
      gap.elapsed,
      ...packets.flatMap(({ cursor }) => (cursor ? [cursor.segment, cursor.elapsed] : [-1, 0])),
    ],
    camera ? [camera.width, camera.height, ...camera.view] : [],
    move ? [...move.from, ...move.to, move.duration, move.elapsed] : [],
    sequence
      ? [
          sequence.top,
          sequence.left,
          ...sequence.drawing.flatMap(([index, { times, delay }]) => [
            index,
            delay,
            ...times.map((time) => time ?? -1),
          ]),
        ]
      : [],
  ]
    .map((group) => group.join(","))
    .join("_");
}

const isView = (value: string) => value === "network" || value === "sequence";
const isBox = (box: number[]) => box.length === 4 && box[2] > 0 && box[3] > 0;

/** A truncated link or a clock for a different event falls back to the numbered packets. */
export function decodeFrame(
  raw: string | null,
  lesson: Lesson,
  departure: Departure,
): FlightFrame | undefined {
  if (!raw || raw.length > 2048) return;
  const [header, ...groups] = raw.split("_");
  const [id, event, view, mode, stop, extra] = header.split(",");
  if (
    id !== lesson.id ||
    Number(event) !== departure.event ||
    !isView(view) ||
    !isView(mode) ||
    (stop !== undefined && stop !== "once") ||
    extra !== undefined ||
    groups.length !== 4
  )
    return;
  const values = groups.map((group) =>
    group ? group.split(",").map((n) => (n ? Number(n) : NaN)) : [],
  );
  if (!values.every((group) => group.every((n) => Math.abs(n) <= 100_000))) return;
  const [[elapsed, ...clocks], box, move, arrows] = values;
  const source = lesson.steps.flatMap((step) => step.events)[departure.event - 1];
  const packets = departedPackets(source, departure);
  if (!(elapsed >= 0) || clocks.length !== packets.length * 2) return;
  for (const [i, packet] of packets.entries()) {
    const segment = clocks[2 * i],
      time = clocks[2 * i + 1];
    if (segment === -1 && time === 0 && packet.status !== "current") continue;
    if (packet.status === "future" || !Number.isInteger(segment) || segment < 0 || time < 0) return;
    packet.cursor = { segment, elapsed: time };
  }

  const flight: PacketFlight = { event: departure.event, mode, gap: { elapsed }, packets };
  if (stop === "once") flight.singleEvent = true;
  if (box.length) {
    const [width, height, ...coords] = box;
    if (width <= 0 || height <= 0 || !isBox(coords)) return;
    flight.camera = { width, height, view: coords };
  }
  if (move.length) {
    const from = move.slice(0, 4),
      to = move.slice(4, 8);
    const [duration, elapsed] = move.slice(8);
    if (
      !flight.camera ||
      move.length !== 10 ||
      !isBox(from) ||
      !isBox(to) ||
      duration <= 0 ||
      elapsed < 0 ||
      elapsed > duration
    )
      return;
    flight.camera.move = { from, to, duration, elapsed };
  }
  const frame: FlightFrame = { view, flight };
  if (arrows.length) {
    const [top, left, ...parts] = arrows;
    if (arrows.length < 2 || parts.length % 5 !== 0) return;
    const drawing: SequencePosition["drawing"] = [];
    for (let i = 0; i < parts.length; i += 5) {
      const [index, delay, ...times] = parts.slice(i, i + 5);
      if (
        !Number.isInteger(index) ||
        index < 0 ||
        delay < 0 ||
        times.some((t) => t < 0 && t !== -1)
      )
        return;
      drawing.push([String(index), { delay, times: times.map((t) => (t === -1 ? null : t)) }]);
    }
    frame.sequence = { top, left, drawing };
  }
  return frame;
}
