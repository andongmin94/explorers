import assert from "node:assert/strict";
import type { CancelToken, Lesson, LessonEvent, Renderer, WireData } from "../types.ts";
import test from "node:test";
import { createLessonPlayer } from "../simulation/player.ts";
import { decodeFrame, encodeFrame } from "../flight-link.ts";
import { animateWithClock, packetClock, playbackClock } from "../simulation/clock.ts";
import { lessonsById, protocolCatalog } from "../lessons/index.ts";
import { learning } from "../lessons/learning.ts";
import { getKeySteps } from "../quiz.ts";

test("DHCP assigns the address on ACK completion and restores it when seeking", async () => {
  let finish: WireData, state: WireData;
  const renderer: Renderer = {
    clear() {},
    snapshot() {},
    overview() {},
    morph() {},
    apply() {},
    run: () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  };
  const player = createLessonPlayer(lessonsById.dhcp, renderer, (s) => {
    state = s;
  });
  const go = async (index: number) => {
    player.jump(index);
    player.pause();
    await Promise.resolve();
    return state.labels.client[1];
  };
  try {
    assert.equal(await go(4), "Unassigned (0.0.0.0)");
    assert.equal(state.event.label, "ACK");
    finish();
    await new Promise(setImmediate);
    assert.equal(state.labels.client[1], "192.168.1.10/24");
    assert.equal(await go(5), "192.168.1.10/24");
    assert.equal(await go(2), "Unassigned (0.0.0.0)");
    player.reset();
    await Promise.resolve();
    assert.equal(state.labels.client[1], "Unassigned (0.0.0.0)");
  } finally {
    player.dispose();
  }
});

test("a file close reaches the data port without closing FTP control; seeking restores both ports", async () => {
  let finish: WireData, arrive: WireData, state: WireData;
  const renderer: Renderer = {
    clear() {},
    snapshot() {},
    overview() {},
    morph() {},
    apply() {},
    run: (_event, _token, landed) =>
      new Promise((resolve) => {
        finish = resolve;
        arrive = landed;
      }),
  };
  const player = createLessonPlayer(lessonsById.ftp, renderer, (snapshot) => {
    state = snapshot;
  });
  try {
    player.jump(4);
    player.pause();
    await Promise.resolve();
    assert.equal(state.event.type, "stream");
    assert.equal(state.devices.data, "open");
    finish();
    await new Promise(setImmediate);
    player.step();
    await Promise.resolve();
    assert.equal(state.event.label, "FIN");
    assert.equal(state.devices.data, "open");
    arrive();
    await Promise.resolve();
    assert.equal(state.devices.data, "closed");
    assert.equal(state.devices.control, "open");
    player.jump(2);
    player.pause();
    await Promise.resolve();
    assert.equal(state.devices.data, "unset");
    player.reset();
    await Promise.resolve();
    assert.equal(state.devices.control, "waiting");
  } finally {
    player.dispose();
  }
});

test("progress counts the 핵심 장면 and the 확인 문제, not the steps played", async (t) => {
  const originalStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const saved = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
    },
  });
  t.after(() => {
    if (originalStorage) Object.defineProperty(globalThis, "localStorage", originalStorage);
    else delete (globalThis as { localStorage?: Storage }).localStorage;
  });
  const {
    getLessonCompletion,
    getLessonStatus,
    markKeyScene,
    markRecall,
    recordLessonProgress,
    markPrediction,
    getLearningSummary,
  } = await import("../progress.ts");
  const lesson = lessonsById.http;
  const entry = protocolCatalog.find((p) => p.id === "http")!;
  let state: WireData;
  const renderer: Renderer = {
    clear() {},
    snapshot() {},
    overview() {},
    morph() {},
    apply() {},
    run() {},
  };
  const player = createLessonPlayer(lesson, renderer, (snapshot) => {
    state = snapshot;
    recordLessonProgress(lesson, snapshot);
  });
  try {
    // Started, but nothing learned yet.
    player.jump(4);
    player.pause();
    await new Promise(setImmediate);
    assert.equal(getLessonCompletion(entry), 0);
    assert.equal(getLessonStatus(entry), "progress");

    // Another tab has saved its own prediction and started a different lesson.
    const key = "protocol-explorer:progress:v1";
    const other = JSON.parse(saved.get(key)!);
    other.http.predictions = { 1: false };
    other.https = { started: true };
    saved.set(key, JSON.stringify(other));
    markPrediction(lesson, 1, true);
    assert.equal(getLearningSummary(lesson).predictionsRight, 0);

    // Every 핵심 장면 reached: the 확인 문제 is still open, however it was watched.
    getKeySteps(lesson).forEach((step) => markKeyScene(lesson, step));
    do {
      player.step();
      await new Promise(setImmediate);
    } while (!state!.done);
    assert.equal(getLessonCompletion(entry), 2 / 3);
    assert.equal(getLessonStatus(entry), "progress");

    const question = learning.http.recall[0].id;
    markRecall(lesson, question, false);
    assert.equal(getLessonCompletion(entry), 2 / 3);
    markRecall(lesson, question, true);
    assert.equal(getLessonCompletion(entry), 1);
    assert.equal(getLessonStatus(entry), "done");
    assert.deepEqual(JSON.parse(saved.get(key)!).https, { started: true });
    assert.deepEqual(JSON.parse(saved.get(key)!).http.predictions, { 1: false });
  } finally {
    player.dispose();
  }
});

test("reset and disposal prevent a pending animation from advancing the lesson", async () => {
  const lesson = {
    nodes: ["client", "web"],
    start: { nodes: ["client"] },
    steps: [{ events: [{ type: "packet", from: "client", to: "web" }] }],
  } as unknown as Lesson;
  const pending: { event: LessonEvent; token: CancelToken; resolve: (value?: unknown) => void }[] =
    [];
  const states: WireData[] = [];
  const renderer: Renderer = {
    clear() {},
    snapshot: () => ({}),
    overview() {},
    morph() {},
    apply() {},
    run: (event, token) => new Promise((resolve) => pending.push({ event, token, resolve })),
  };
  const player = createLessonPlayer(lesson, renderer, (state) => states.push(state));
  try {
    player.reset();
    await Promise.resolve();
    assert.equal(states.at(-1).started, false);

    player.step();
    await Promise.resolve();
    assert.equal(states.at(-1).running, true);
    assert.equal(pending[0].event.type, "focus");

    player.reset();
    await Promise.resolve();
    assert.equal(pending[0].token.cancelled, true);
    const resetState = states.at(-1);
    pending[0].resolve();
    await new Promise(setImmediate);
    assert.equal(states.at(-1), resetState);
    assert.equal(resetState.started, false);

    player.step();
    pending[1].resolve();
    await new Promise(setImmediate);
    player.step();
    pending[2].resolve();
    await new Promise(setImmediate);
    assert.equal(states.at(-1).done, true);
    assert.deepEqual(states.at(-1).steps, ["done"]);

    player.reset();
    player.step();
    await Promise.resolve();
    const notificationCount = states.length;
    player.dispose();
    assert.equal(pending[3].token.cancelled, true);
    pending[3].resolve();
    await new Promise(setImmediate);
    assert.equal(states.length, notificationCount);
  } finally {
    player.dispose();
  }
});

test("the playback clock respects pause, speed and cancellation", async () => {
  const originalFrame = globalThis.requestAnimationFrame;
  const frames: FrameRequestCallback[] = [];
  const progress: number[] = [];
  globalThis.requestAnimationFrame = (callback) => frames.push(callback);
  playbackClock.setSpeed(1);
  playbackClock.resume();
  try {
    const token = { cancelled: false };
    const finished = animateWithClock(100, token, (value) => progress.push(value));
    frames.shift()!(0);
    frames.shift()!(25);
    playbackClock.pause();
    frames.shift()!(75);
    assert.deepEqual(progress, [0, 0.25, 0.25]);
    assert.equal(frames.length, 0);
    playbackClock.setSpeed(2);
    playbackClock.resume();
    frames.shift()!(5000);
    frames.shift()!(5025);
    frames.shift()!(5050);
    await finished;
    assert.deepEqual(progress, [0, 0.25, 0.25, 0.25, 0.75, 1]);

    const cancelled = { cancelled: false };
    const cancelledProgress: number[] = [];
    const stopped = animateWithClock(100, cancelled, (value) => cancelledProgress.push(value));
    playbackClock.pause();
    frames.shift()!(5100);
    cancelled.cancelled = true;
    playbackClock.resume();
    frames.shift()!(5200);
    await stopped;
    assert.deepEqual(cancelledProgress, [0]);

    // Reload partway along the second leg. Rebuild the first, then advance
    // only the remaining 60 ms at 2× regardless of time spent paused.
    playbackClock.pause();
    const leg = packetClock(token, { segment: 1, elapsed: 40 });
    const positions: number[] = [];
    assert.equal(await leg(200, (x) => positions.push(x)), false);
    const moving = leg(100, (x) => positions.push(x));
    assert.deepEqual(positions, [1, 0.4]);
    assert.equal(frames.length, 0);
    playbackClock.resume();
    frames.shift()!(10000);
    frames.shift()!(10015);
    frames.shift()!(10030);
    assert.equal(await moving, true);
    assert.deepEqual(positions.slice(-2), [0.7, 1]);
  } finally {
    playbackClock.setSpeed(1);
    playbackClock.resume();
    if (originalFrame) globalThis.requestAnimationFrame = originalFrame;
    else delete (globalThis as { requestAnimationFrame?: unknown }).requestAnimationFrame;
  }
});

test("a UDP burst records each departure and loss, and a paused rewind removes the abandoned packets", async () => {
  let state: WireData,
    report: WireData,
    finish: WireData,
    flight: WireData,
    mode: WireData,
    clearedImmediately: boolean | undefined;
  const renderer: Renderer = {
    clear(immediate) {
      clearedImmediately = immediate;
    },
    snapshot() {},
    overview() {},
    morph() {},
    apply() {},
    run: (_event, token, _landed, packetState, motion) =>
      new Promise((resolve) => {
        flight = token;
        mode = motion?.mode;
        report = packetState;
        finish = resolve;
      }),
  };
  const player = createLessonPlayer(
    lessonsById.udp,
    renderer,
    (s) => {
      state = s;
    },
    { mode: "sequence" },
  );
  try {
    player.jump(2);
    assert.equal(mode, "sequence");
    report(0, "current");
    await Promise.resolve();
    const stream = state.completedEvents;
    assert.deepEqual(state.packets.slice(5, 8), ["current", "future", "future"]);
    player.pause();
    player.setMode("network");
    player.setMode("sequence");
    await Promise.resolve();
    assert.equal(flight.cancelled, false);
    assert.equal(state.running, true);
    assert.equal(state.playing, false);
    assert.deepEqual(state.packets.slice(5, 8), ["current", "future", "future"]);
    player.setMode("network");
    player.play();
    report(1, "current");
    await Promise.resolve();
    assert.deepEqual(state.packets.slice(5, 8), ["current", "current", "future"]);
    report(1, "lost");
    await Promise.resolve();
    assert.equal(state.packets[6], "lost");

    player.pause();
    player.jump(1, { paused: true });
    assert.equal(clearedImmediately, true);
    report(2, "current");
    finish();
    await new Promise(setImmediate);
    assert.equal(state.activeStep, 1);
    assert.equal(state.playing, false);
    assert.equal(state.running, false);
    assert.deepEqual(state.packets.slice(5, 8), ["future", "future", "future"]);

    player.jump(2, {
      paused: true,
      departure: { event: stream, k: 1, current: [0, 1] },
      finished: [1],
    });
    await Promise.resolve();
    assert.deepEqual(state.packets.slice(5, 8), ["current", "current", "future"]);
    assert.equal(state.completedEvents, stream);
    assert.deepEqual(state.steps.slice(0, 3), ["todo", "done", "active"]);
    player.jump(1, { paused: true });
    await Promise.resolve();
    assert.deepEqual(state.finishedSteps, [1]);
  } finally {
    player.dispose();
  }
});

test("one toggle pauses a single event and resuming it does not start a second event", async () => {
  let state: WireData,
    finish: WireData,
    runs = 0;
  const renderer: Renderer = {
    clear() {},
    snapshot() {},
    overview() {},
    morph() {},
    apply() {},
    run: () =>
      new Promise((resolve) => {
        runs++;
        finish = resolve;
      }),
  };
  const player = createLessonPlayer(lessonsById.icmp, renderer, (s) => {
    state = s;
  });
  try {
    player.jump(4, { paused: true });
    player.step();
    await Promise.resolve();
    assert.equal(state.playing, true);
    player.toggle();
    await Promise.resolve();
    assert.equal(state.playing, false);
    assert.equal(playbackClock.paused, true);
    player.toggle();
    finish();
    await new Promise(setImmediate);
    assert.equal(state.playing, false);
    assert.equal(state.running, false);
    assert.equal(runs, 1);
    assert.equal(state.packets[7], "future");

    // A second player opening the link must stop at the same arrival.
    player.jump(4, { paused: true });
    player.step();
    player.pause();
    const flight = player.flight!;
    flight.packets[0].cursor = { segment: 1, elapsed: 32.5 };
    const departure = { event: flight.event, k: 0, current: [0] };
    const link = encodeFrame("icmp", { view: "network", flight });
    const motion = decodeFrame(link, lessonsById.icmp, departure)!.flight;
    assert.deepEqual(motion, flight);
    const recipient = createLessonPlayer(lessonsById.icmp, renderer, (s) => {
      state = s;
    });
    try {
      recipient.jump(4, { paused: true, departure, motion });
      recipient.play();
      finish();
      await new Promise(setImmediate);
      assert.equal(state.playing, false);
      assert.equal(state.packets[7], "future");
    } finally {
      recipient.dispose();
    }
  } finally {
    player.dispose();
  }
});
