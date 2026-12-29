// The protocol explorer's state machine (port of the vanilla main.js wiring,
// ui/quiz.js and the inspector's open/close/step) as an external store for
// React. One lesson player runs at a time; its snapshots drive the network
// scene, the sequence view and every panel. The imperative scenes attach
// themselves (attachNetwork / attachSequence) and are updated here, at the
// same moments the vanilla page updated them.
import { useSyncExternalStore } from "react";

import { replaceLessonQuery } from "@/lib/lesson-rail.ts";
import { PHONE } from "@/lib/use-media-query.ts";
import { decodeFrame, encodeFrame, type FlightFrame } from "./flight-link.ts";
import { protocolCatalog } from "./lessons/catalog.ts";
import { isLessonId, loadedLesson, loadLesson } from "./lessons/load.ts";
import { getLessonPackets } from "./packets/encode.ts";
import { markKeyScene, markPrediction, recordLessonProgress } from "./progress.ts";
import {
  getGuidedStops,
  getHoldingQuiz,
  getKeySteps,
  getLessonQuizzes,
  getPacketPositions,
  getPendingQuiz,
  getQuizForStep,
  getUpcomingPacket,
  nextQuiz,
} from "./quiz.ts";
import { playbackClock } from "./simulation/clock.ts";
import { createNetworkAnimation } from "./simulation/network-animation.ts";
import { createLessonPlayer } from "./simulation/player.ts";
import {
  sequencePosition,
  updateSequenceDiagram,
  type SequencePanel,
  type SequencePosition,
} from "./simulation/sequence.ts";
import type { Lesson, LessonEvent, PlaybackState, Quiz, Renderer, ViewMode } from "./types.ts";

type NetworkScene = ReturnType<typeof createNetworkAnimation>;
type Player = ReturnType<typeof createLessonPlayer>;

export const SPEEDS = [0.5, 1, 2];
const GUIDED_STORAGE_KEY = "protocol-explorer:guided";
const SPEED_STORAGE_KEY = "protocol-explorer:speed";
const VIEW_STORAGE_KEY = "protocol-explorer:view";
const FLIGHT_KEY = "protocol-explorer:flight";

/** A reload can have a newer frame than the one in the address bar. */
function takeFlight(lesson: string) {
  try {
    const raw = sessionStorage.getItem(FLIGHT_KEY);
    if (!raw) return;
    sessionStorage.removeItem(FLIGHT_KEY);
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
    if (navigation?.type !== "reload") return;
    const saved: FlightFrame & {
      lesson: string;
      inspected: number | null;
    } = JSON.parse(raw);
    if (saved.lesson === lesson) return saved;
  } catch {
    // The URL works without storage, too.
  }
}

const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private mode: keep it for this visit */
  }
};

/** The prediction sheet while it is open. */
export interface QuizSession {
  quiz: Quiz;
  lesson: Lesson;
  wasPlaying: boolean;
  /** The chosen answer (index), once answered. */
  picked: number | null;
}

export interface Snapshot {
  lesson: Lesson;
  /** Position in the protocol list (slide direction, "01"). */
  order: number;
  playback: PlaybackState | null;
  guided: boolean;
  speed: number;
  view: ViewMode;
  /** The prediction that still hides its answer. */
  pending: Quiz | null;
  /** The question that hides the current step's text (pending, or later in the step). */
  holding: Quiz | null;
  /** The question that can be opened now (the key is enabled). */
  available: Quiz | null;
  /** The next question at or after the upcoming packet (the key's label). */
  upcoming: Quiz | null;
  /** Whether `available` was already answered in this run. */
  availableAnswered: boolean;
  quiz: QuizSession | null;
  /** The packet open in the inspector. */
  inspected: number | null;
  /** A lesson that was asked for but could not be fetched. */
  failed: string | null;
}

/** The lesson named by ?lesson=…, else HTTP (the vanilla page always opened HTTP). */
export function initialLessonId(search: string = globalThis.location?.search ?? "") {
  const id = new URLSearchParams(search).get("lesson");
  return isLessonId(id) ? id : "http";
}

const lessonUrl = (id: string) => (id === "http" ? "./" : `./?lesson=${encodeURIComponent(id)}`);

export class ProtocolController {
  lesson: Lesson;
  playback: PlaybackState | null = null;
  guided = read(GUIDED_STORAGE_KEY) !== "0";
  speed = 1;
  view: ViewMode = read(VIEW_STORAGE_KEY) === "sequence" ? "sequence" : "network";
  private player: Player | null = null;
  private network: NetworkScene | null = null;
  private sequence: SequencePanel | null = null;
  private savedSequence?: SequencePosition;
  private stops = { events: new Set<number>(), midStream: new Set<number>() };
  /** A packet inside a stream the guided mode already held before. */
  private heldInStream = -1;
  /** lesson id → packets whose prediction was answered in this run. */
  private answered = new Map<string, Set<number>>();
  private quiz: QuizSession | null = null;
  /** Playing on to show a predicted packet: pause once it has arrived. */
  private reveal: { lesson: Lesson; packet: number; wasPlaying: boolean } | null = null;
  private inspected: number | null = null;
  private listeners = new Set<() => void>();
  private cached: Snapshot | null = null;

  /** What the player draws on: the attached network scene (a no-op until it mounts). */
  private renderer: Renderer = {
    clear: (immediate) => this.network?.clear(immediate),
    snapshot: () => this.network?.snapshot(),
    overview: (nodes, labels) => this.network?.overview(nodes, labels),
    morph: (previous, token) => {
      if (previous) this.network?.morph(previous, token);
    },
    apply: (event) => this.network?.apply(event),
    run: (event, token, landed, setPacketState, flight) =>
      this.network?.run(event, token, landed, setPacketState, flight),
  };

  /** The lesson asked for last; an older one that arrives later is dropped. */
  private wanted = "";
  private failed: string | null = null;

  /** Opens on a loaded lesson (main.tsx awaits its chunk before the first render). */
  constructor(lesson: Lesson) {
    this.lesson = lesson;
    const savedSpeed = Number(read(SPEED_STORAGE_KEY));
    if (SPEEDS.includes(savedSpeed)) this.speed = savedSpeed;
    playbackClock.setSpeed(this.speed);
  }

  /* ---------- store ---------- */

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): Snapshot => {
    if (this.cached) return this.cached;
    const lesson = this.lesson;
    const state = this.playback;
    const answered = this.answeredIn(lesson);
    const reveal = this.reveal;
    const available = reveal || !state ? null : getQuizForStep(lesson, state);
    const upcoming = reveal
      ? (getLessonQuizzes(lesson).find((quiz) => quiz.packet > reveal.packet) ?? null)
      : (available ?? (state ? nextQuiz(lesson, state) : null));
    this.cached = {
      lesson,
      order: protocolCatalog.findIndex((protocol) => protocol.id === lesson.id),
      playback: state,
      guided: this.guided,
      speed: this.speed,
      view: this.view,
      pending: state ? getPendingQuiz(lesson, state, answered) : null,
      holding: getHoldingQuiz(lesson, state, answered),
      available,
      upcoming,
      availableAnswered: Boolean(available && answered.has(available.packet)),
      quiz: this.quiz,
      inspected: this.inspected,
      failed: this.failed,
    };
    return this.cached;
  };

  private emit() {
    this.cached = null;
    for (const listener of this.listeners) listener();
  }

  private answeredIn(lesson: Lesson) {
    const answered = this.answered.get(lesson.id) ?? new Set<number>();
    // A shared reveal can be in progress before the packet leaves. Suppress
    // its question without recording an answer for the recipient.
    if (this.reveal?.lesson === lesson && !answered.has(this.reveal.packet))
      return new Set([...answered, this.reveal.packet]);
    return answered;
  }

  /* ---------- scenes ---------- */

  /** The network scene mounted: start the first lesson once fonts are in (labels are measured). */
  attachNetwork(scene: NetworkScene) {
    this.network = scene;
    if (this.player) {
      // A remount (React StrictMode in development): draw the lesson again from the start.
      this.resetLesson();
      return;
    }
    // The start screen shows the lesson's network at once; the lesson starts
    // (and lays the labels out again) when the fonts are in.
    scene.overview(this.lesson.nodes, this.lesson.labels);
    const begin = () => {
      this.ready();
    };
    if (typeof document !== "undefined" && document.fonts?.ready)
      void document.fonts.ready.then(begin);
    else begin();
  }

  detachNetwork(scene: NetworkScene) {
    if (this.network === scene) this.network = null;
  }

  attachSequence(panel: SequencePanel) {
    this.sequence = panel;
    if (this.playback) this.updateSequence(this.playback);
  }

  detachSequence(panel: SequencePanel) {
    if (this.sequence === panel) this.sequence = null;
  }

  /* ---------- lessons ---------- */

  /** Open a protocol; the open one starts over. */
  selectLesson(lessonId: string, fromUrl = false) {
    this.wanted = lessonId;
    this.dismissFailure();
    if (!fromUrl && this.lesson.id === lessonId && this.player) return this.resetLesson();
    const lesson = loadedLesson(lessonId);
    if (!lesson) {
      loadLesson(lessonId).then(
        () => {
          if (this.wanted === lessonId) this.selectLesson(lessonId, fromUrl);
        },
        () => {
          if (this.wanted !== lessonId) return;
          this.failed = lessonId;
          this.emit();
        },
      );
      return;
    }
    if (!fromUrl && typeof history !== "undefined") {
      // An in-page lesson switch doesn't fire pagehide. Finish the old entry first.
      this.syncLink();
      history.pushState(null, "", lessonUrl(lessonId));
    }
    this.startLesson(lesson);
  }

  // Starting the initial player when fonts arrive must not cancel a pending selection.
  private startLesson(lesson: Lesson) {
    this.cancelQuiz();
    this.inspected = null;
    this.player?.dispose();
    this.lesson = lesson;
    this.answered.delete(lesson.id);
    this.heldInStream = -1;
    this.stops = getGuidedStops(lesson);
    const stops = this.stops;
    this.playback = null;
    // Asynchronous notifications must not read a newer lesson.
    const player = createLessonPlayer(
      lesson,
      this.renderer,
      (state) => this.onState(state, lesson),
      {
        mode: this.view,
        stopBefore: (eventIndex) => this.guided && stops.events.has(eventIndex),
      },
    );
    this.player = player;
    if (!this.restorePosition(player, lesson)) player.reset();
    this.emit();
  }

  private frame(): FlightFrame | undefined {
    const flight = this.player?.flight;
    if (!flight) return;
    return {
      view: this.view,
      flight: { ...flight, camera: this.network?.camera },
      sequence: this.sequence ? sequencePosition(this.sequence) : undefined,
    };
  }

  /** Refresh on playback changes and when copying, never on the animation loop. */
  syncLink = () => {
    const state = this.playback;
    if (!state || matchMedia(PHONE).matches || initialLessonId() !== this.lesson.id) return;
    // Completed scene dots belong to this history entry, not to a shared link.
    const finished = state.finishedSteps;
    if (finished.join() !== (history.state?.protocolSteps ?? []).join())
      history.replaceState({ ...history.state, protocolSteps: finished }, "");
    const frame = this.frame();
    const current = state.packets.flatMap((s, i) => (s === "current" ? [i + 1] : []));
    replaceLessonQuery({
      view: frame ? null : this.view,
      step: state.started ? state.activeStep + 1 : null,
      event: state.completedEvents || null,
      sent: frame ? state.packets.findLastIndex((s) => s !== "future") + 1 : null,
      flight: current.join() || null,
      packet: this.inspected === null ? null : this.inspected + 1,
      reveal: this.reveal && !this.reveal.wasPlaying ? this.reveal.packet + 1 : null,
      frame: frame ? encodeFrame(this.lesson.id, frame) : null,
    });
  };

  /** Save the last painted frame once, without storage writes on the animation loop. */
  saveFlight = () => {
    if (matchMedia(PHONE).matches) return;
    try {
      const frame = this.frame();
      if (!frame) return sessionStorage.removeItem(FLIGHT_KEY);
      sessionStorage.setItem(
        FLIGHT_KEY,
        JSON.stringify({ lesson: this.lesson.id, inspected: this.inspected, ...frame }),
      );
    } catch {
      // The lesson URL remains usable in private browsing.
    }
  };

  /** Step and packet numbers in a shared link match their one-based labels. */
  private restorePosition(player: Player, lesson: Lesson) {
    if (matchMedia(PHONE).matches || initialLessonId() !== lesson.id) return false;
    const saved = takeFlight(lesson.id);
    const query = new URLSearchParams(location.search);
    // A stationary link can also name the view, including on the overview.
    const view = query.get("view");
    if (view === "sequence" || view === "network") {
      this.view = view;
      player.setMode(view);
    }
    const packet = saved ? (saved.inspected ?? -1) : Number(query.get("packet")) - 1;
    const positions = getPacketPositions(lesson);
    const position = positions[packet];
    // The browser chooses the reload URL before pagehide. A stream may have
    // sent another packet by the time the final frame is painted.
    const sent = saved
      ? positions.findLastIndex(
          ({ event, k }) =>
            event === saved.flight.event && saved.flight.packets[k]?.status !== "future",
        )
      : Number(query.get("sent")) - 1;
    const step = saved
      ? positions[sent]?.step
      : query.has("step")
        ? Number(query.get("step")) - 1
        : (position?.step ?? -1);
    if (!lesson.steps[step]) return false;
    const completedEvents = saved?.flight.event ?? Number(query.get("event"));
    if (position && position.step <= step) this.inspected = packet;
    // Looking at an earlier packet does not rewind the stream. Older links only named the selection.
    const last = Math.max(positions[sent]?.step === step ? sent : -1, this.inspected ?? -1);
    const lastPosition = positions[last];
    const resuming = lastPosition?.step === step && lastPosition.event >= completedEvents;
    const current =
      query
        .get("flight")
        ?.split(",")
        .flatMap((value) => {
          const index = Number(value) - 1;
          const p = positions[index];
          return resuming && index <= last && p?.event === lastPosition.event ? [p.k] : [];
        }) ?? [];
    const departure = resuming ? { ...lastPosition, current } : undefined;
    const frame =
      saved ??
      (departure && last === sent && departure.event === completedEvents
        ? decodeFrame(query.get("frame"), lesson, departure)
        : undefined);
    if (frame?.view) {
      // A link chooses the initial view without changing the recipient's preferences.
      this.view = frame.view;
      player.setMode(frame.view);
    }
    if (departure) {
      this.heldInStream = last + 1;
      // The first restored packet can be drawn before the player's first notification.
      this.network?.setDevices(lesson.id, lesson.devices, null, false);
    }
    this.savedSequence =
      departure && frame?.flight.event === departure.event ? frame.sequence : undefined;
    // A reveal carries only a stop destination, never the learner's answer.
    const target = Number(query.get("reveal")) - 1;
    if (
      positions[target]?.event >= completedEvents &&
      getLessonQuizzes(lesson).some((quiz) => quiz.packet === target)
    )
      this.reveal = { lesson, packet: target, wasPlaying: false };
    player.jump(step, {
      paused: true,
      completedEvents,
      departure,
      motion: frame?.flight,
      finished: history.state?.protocolSteps,
    });
    return true;
  }

  /**
   * Ask again for the lesson that failed. Online, by opening its page: after
   * a deploy the files this page knows are gone, and only a new page names
   * the new ones.
   */
  retryLesson() {
    const id = this.failed;
    if (!id) return;
    if (navigator.onLine) location.assign(lessonUrl(id));
    else this.selectLesson(id);
  }

  dismissFailure() {
    if (!this.failed) return;
    this.failed = null;
    this.emit();
  }

  /** Back to the overview; a pending reveal no longer applies. */
  resetLesson() {
    this.cancelQuiz();
    this.answered.delete(this.lesson.id);
    this.heldInStream = -1;
    this.player?.reset();
  }

  private onState(state: PlaybackState, lesson: Lesson) {
    if (lesson !== this.lesson) return;
    this.playback = state;
    recordLessonProgress(lesson, state);
    // Guided: hold before a predicted packet inside a stream (packet events
    // are held by the player itself, before the event starts).
    const upcoming = getUpcomingPacket(state);
    if (
      this.guided &&
      state.playing &&
      state.running &&
      this.stops.midStream.has(upcoming) &&
      this.reveal?.packet !== upcoming &&
      this.heldInStream !== upcoming
    ) {
      this.heldInStream = upcoming;
      this.player?.pause();
    }
    const keySteps = getKeySteps(lesson);
    if (state.started && !state.done && keySteps.includes(state.activeStep))
      markKeyScene(lesson, state.activeStep);
    if (state.labels) this.network?.setLabels(state.labels);
    this.network?.setDevices(lesson.id, state.devices, state.event, state.running);
    if (this.inspected !== null && !this.visiblePackets().includes(this.inspected))
      this.inspected = null;
    this.updateSequence(state);
    // Playing on to reveal: stop once the packet has arrived, unless the
    // lesson was already playing before the question was opened.
    const reveal = this.reveal;
    if (reveal) {
      const status = state.packets[reveal.packet];
      if (
        reveal.lesson !== lesson ||
        !state.started ||
        (status === "future" && reveal.packet !== upcoming)
      )
        this.reveal = null;
      else if (status === "past" || status === "lost") {
        this.reveal = null;
        if (!reveal.wasPlaying && state.playing) this.player?.pause();
      }
    }
    this.emit();
  }

  private updateSequence(state: PlaybackState) {
    const panel = this.sequence;
    if (!panel) return;
    const lesson = this.lesson;
    // The sequence's step label would name the pending answer (e.g. "Server Hello").
    const pending = getHoldingQuiz(lesson, state, this.answeredIn(lesson));
    panel._maskedStep = pending && state.steps[pending.step] !== "done" ? pending.step : undefined;
    panel._inspected = this.inspected;
    updateSequenceDiagram(panel, state, lesson, this.savedSequence);
    this.savedSequence = undefined;
  }

  /** The inspected packet's arrow in the sequence view. */
  private markInspected() {
    const panel = this.sequence;
    if (!panel) return;
    panel._inspected = this.inspected;
    for (const arrow of panel.querySelectorAll<SVGGElement>(".seq-arrow")) {
      arrow.classList.toggle("is-inspected", Number(arrow.dataset.packet) === this.inspected);
    }
  }

  /* ---------- playback ---------- */

  /**
   * The player, for a control the learner pressed. The first lesson waits for
   * the fonts; a press before that starts it at once instead of being lost.
   */
  private ready() {
    if (!this.player && this.network) this.startLesson(this.lesson);
    return this.player;
  }

  toggle = () => {
    const player = this.ready();
    if (this.reveal && !this.playback?.playing) this.playReveal(this.reveal.packet);
    else player?.toggle();
  };
  stepEvent = () => {
    this.reveal = null;
    this.ready()?.step();
  };
  pause = () => this.player?.pause();

  jumpToStep(index: number) {
    const player = this.ready();
    if (!player) return;
    this.cancelQuiz();
    this.heldInStream = -1;
    player.jump(index, {
      paused: Boolean(this.playback?.started && !this.playback.playing),
    });
  }

  next = () => {
    const state = this.playback;
    if (!state?.started) return this.jumpToStep(0);
    if (state.activeStep < this.lesson.steps.length - 1) this.jumpToStep(state.activeStep + 1);
  };

  previous = () => {
    const state = this.playback;
    if (!state?.started) return;
    if (state.done) return this.jumpToStep(this.lesson.steps.length - 1);
    if (state.activeStep > 0) this.jumpToStep(state.activeStep - 1);
    else this.resetLesson();
  };

  /** The deck's seek slider: 0 = overview, n = step n. */
  seek = (value: number) => (value === 0 ? this.resetLesson() : this.jumpToStep(value - 1));

  setSpeed(speed: number) {
    this.speed = speed;
    playbackClock.setSpeed(speed);
    write(SPEED_STORAGE_KEY, String(speed));
    this.emit();
  }

  setGuided(on: boolean) {
    this.guided = on;
    write(GUIDED_STORAGE_KEY, on ? "1" : "0");
    this.emit();
  }

  setView(view: ViewMode) {
    if (view === this.view) return;
    this.view = view;
    this.player?.setMode(view);
    write(VIEW_STORAGE_KEY, view);
    this.emit();
  }

  toggleView = () => this.setView(this.view === "sequence" ? "network" : "sequence");

  /* ---------- prediction ---------- */

  openQuiz = () => {
    const state = this.playback;
    const lesson = this.lesson;
    if (!state) return;
    const quiz = getQuizForStep(lesson, state);
    if (!quiz) return;
    const wasPlaying = state.playing;
    if (state.playing) this.player?.pause();
    this.quiz = { quiz, lesson, wasPlaying, picked: null };
    // A retry hides clues again. The saved first answer stays in progress.
    if (!matchMedia(PHONE).matches && this.answered.get(lesson.id)?.delete(quiz.packet))
      this.updateSequence(state);
    this.emit();
  };

  answerQuiz(index: number) {
    const open = this.quiz;
    if (!open || open.picked !== null) return;
    const picked = open.quiz.choices[index];
    if (!this.answered.has(open.lesson.id)) this.answered.set(open.lesson.id, new Set());
    this.answered.get(open.lesson.id)!.add(open.quiz.packet);
    markPrediction(open.lesson, open.quiz.packet, picked.correct);
    this.quiz = { ...open, picked: index };
    // The step's explanation opens now that the answer is given.
    if (this.playback) this.updateSequence(this.playback);
    this.emit();
  }

  closeQuiz = () => {
    if (!this.quiz) return;
    this.quiz = null;
    this.emit();
  };

  /** 실제로 확인: play through the guided hold until the predicted packet has arrived. */
  revealQuiz = () => {
    const open = this.quiz;
    if (!open) return;
    this.quiz = null;
    this.emit();
    if (open.lesson !== this.lesson) return;
    this.reveal = { lesson: open.lesson, packet: open.quiz.packet, wasPlaying: open.wasPlaying };
    this.playReveal(open.quiz.packet);
  };

  private playReveal(packet: number) {
    this.player?.play({ release: getPacketPositions(this.lesson)[packet].event });
  }

  /** Forget a pending reveal (new lesson, reset, jump). */
  private cancelQuiz() {
    this.reveal = null;
    this.quiz = null;
  }

  /* ---------- inspector ---------- */

  /** Packets on the table (sent so far); the inspector steps through these. */
  visiblePackets(): number[] {
    const state = this.playback;
    if (!state?.started) return [];
    return state.packets.flatMap((status, index) => (status === "future" ? [] : [index]));
  }

  inspect = (index: number) => {
    if (!this.visiblePackets().includes(index)) return;
    if (this.playback?.playing || this.playback?.running) this.player?.pause();
    this.inspected = index;
    this.markInspected();
    this.emit();
  };

  closeInspector = () => {
    if (this.inspected === null) return;
    this.inspected = null;
    this.markInspected();
    this.emit();
  };

  stepInspector = (direction: 1 | -1) => {
    if (this.inspected === null) return;
    const visible = this.visiblePackets();
    const next = visible[visible.indexOf(this.inspected) + direction];
    if (next === undefined) return;
    this.inspected = next;
    this.markInspected();
    this.emit();
  };

  /** ←/→: the inspector's packets while it is open, else the steps. */
  forward = () => (this.inspected !== null ? this.stepInspector(1) : this.next());
  backward = () => (this.inspected !== null ? this.stepInspector(-1) : this.previous());

  /** Stop the player (page unload in tests, hot reload). */
  dispose() {
    this.player?.dispose();
    this.player = null;
  }
}

export function useController(controller: ProtocolController) {
  return useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot);
}

/** The packets of a lesson in table order (memoised by encode.ts). */
export const lessonPackets = (lesson: Lesson): LessonEvent[] => getLessonPackets(lesson);
