// The common learning model every explorer follows:
//   목표 → 관찰 → 예측 → 확인 → 설명 → 비교 → 정리
// This module holds the shared wording (LABELS), the experiment order
// (nextExperiment) and learning progress kept in localStorage
// (createProgress, lessonStatus). The 정리 panel and the progress line are
// React components in src/components/learning. See docs/DESIGN.md →
// "Learning model". Same data and storage key as shared/lesson-kit.js, so
// progress carries over between the vanilla and the React pages.

/** Exact Korean labels for the shared UI ideas. Use these, not synonyms. */
export const LABELS = {
  scenario: "대표 시나리오", // header context: "01 대표 시나리오"
  goal: "학습 목표",
  start: "학습 시작",
  resume: "이어서 재생",
  pause: "일시정지",
  replay: "다시 재생",
  guided: "핵심 장면에서 멈추기",
  scene: "핵심 장면", // a guided stop; "장면" alone means only this
  scenesTab: "장면",
  explainTab: "해설",
  scopeTab: "범위", // rules, terms, model notes
  jumpToScene: "핵심 장면으로 이동",
  now: "이번", // "이번 사건", "이번 접근", "이번 요청"
  key: "핵심", // the per-step takeaway note
  predict: (target: string) => `${target}, 먼저 맞혀보기 →`,
  predictTitle: "예측",
  reveal: "실제로 확인 →",
  correct: "맞았습니다.",
  wrong: (answer: string) => `정답은 ${answer}입니다.`,
  compare: "두 방식 비교",
  compareEnd: "결과 비교 →",
  compareDone: "결과 비교",
  compareSub: "같은 입력 · 다른 방식",
  backToFork: "갈림길로 돌아가기",
  recap: "정리",
  recapPoints: "핵심 정리",
  recall: "확인 문제",
  next: "다음 실험 →",
  progress: "학습 진도",
  misconception: "오개념 바로잡기",
  misconceptionWrong: "흔한 오해",
  misconceptionRight: "실제로는",
  misconceptionCheck: "이 실험에서 확인",
  custom: "직접 실험",
} as const;

export interface Experiment {
  id: string;
  href: string;
  title: string;
}

/** Learning order across the explorers; the 정리 panel links to the next. */
export const EXPERIMENTS: Experiment[] = [
  { id: "protocol", href: "/protocol/", title: "인터넷 프로토콜" },
  { id: "cpu", href: "/cpu/", title: "CPU 스케줄링" },
  { id: "memory", href: "/memory/", title: "페이지 교체" },
  { id: "transaction", href: "/transaction/", title: "트랜잭션과 잠금" },
  { id: "disk", href: "/disk/", title: "디스크 스케줄링" },
  { id: "git", href: "/git/", title: "Git 브랜치와 병합" },
];

export function nextExperiment(id: string): Experiment | null {
  const i = EXPERIMENTS.findIndex((e) => e.id === id);
  return i < 0 ? null : EXPERIMENTS[(i + 1) % EXPERIMENTS.length];
}

const STORE_KEY = "explorers:progress:v1";

export interface ProgressStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function memoryStore(): ProgressStore {
  const map = new Map<string, string>();
  return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, String(v)) };
}

// Changing the run recreates its progress object, but stays in the same document.
let pageStore: ProgressStore | undefined;
function defaultStore(): ProgressStore {
  if (pageStore) return pageStore;
  try {
    if (globalThis.localStorage) return globalThis.localStorage;
  } catch {
    // The browser can deny access to the localStorage property itself.
  }
  return (pageStore = memoryStore());
}

interface Totals {
  scenes: number;
  sceneIds?: string[];
  resume?: Record<string, string>;
  recall: number;
  compare: boolean;
}

interface ProgressState {
  scenes: string[];
  predictions: Record<string, boolean>;
  followUps: Record<string, boolean>;
  recall: Record<string, boolean>;
  compared: boolean;
  totals?: Totals;
}

export interface ProgressSummary {
  scenesSeen: number;
  scenesTotal: number;
  predictionsAnswered: number;
  predictionsRight: number;
  followUps?: { right: number; answered: number };
  compare: boolean;
  compared: boolean;
  recallRight: number;
  recallTotal: number;
  recallResults: Readonly<Record<string, boolean>>;
  ratio: number;
  done: boolean;
}

export interface Progress {
  readonly resume?: Record<string, string>;
  markScene(sceneId: string | number): void;
  hasScene(sceneId: string | number): boolean;
  markPrediction(
    predId: string | number,
    correct: boolean,
    group?: "predictions" | "followUps",
  ): void;
  markCompared(): void;
  markRecall(recallId: string | number, correct: boolean): void;
  summary(): ProgressSummary;
  onChange(fn: (summary: ProgressSummary) => void): () => void;
  reset(): void;
}

export interface ProgressOptions {
  /** A count, or the stops on the active path when a lesson has several paths. */
  scenes?: number | string[];
  /** Query parameters selecting the path counted by these stops. */
  resume?: Record<string, string>;
  recall?: number;
  compare?: boolean;
  store?: ProgressStore;
}

/**
 * Progress for one lesson. Scenes are the guided stops (any stable id),
 * predictions keep the first verdict and recall questions allow retries.
 * The lesson counts as done once every scene was seen, the
 * comparison was opened (unless `compare: false`) and every recall question
 * was answered correctly. Totals are stored too, so the lesson rail can show
 * status for lessons that are not open.
 *
 * Ids: one per lesson, "<explorer>" for the first lesson or
 * "<explorer>:<lesson>" (see lessonId), e.g. createProgress("cpu:sjf", { scenes: 5, recall: 2 }).
 */
export function createProgress(
  id: string,
  { scenes = 0, recall = 0, compare = true, resume, store = defaultStore() }: ProgressOptions = {},
): Progress {
  const empty = (): ProgressState => ({
    scenes: [],
    predictions: {},
    followUps: {},
    recall: {},
    compared: false,
  });
  const totals: Totals =
    typeof scenes === "number"
      ? { scenes, recall, compare }
      : { scenes: scenes.length, sceneIds: scenes, recall, compare };
  if (resume) totals.resume = resume;
  const saved = readAll(store)[id];
  let state = { ...empty(), ...saved, totals };
  let snapshot = summarize(state);
  const listeners = new Set<(summary: ProgressSummary) => void>();

  function publish() {
    snapshot = summarize(state);
    listeners.forEach((fn) => fn(snapshot));
  }

  // Apply just this action to the latest record, including marks from other tabs.
  function update(change: (current: ProgressState) => void) {
    const all = readAll(store);
    state = { ...empty(), ...all[id], totals };
    change(state);
    all[id] = state;
    try {
      store.setItem(STORE_KEY, JSON.stringify(all));
    } catch {
      const memory = memoryStore();
      if (store === defaultStore()) pageStore = memory;
      store = memory;
      store.setItem(STORE_KEY, JSON.stringify(all));
    }
    publish();
  }

  function onStorage(event: StorageEvent) {
    if (event.key !== STORE_KEY && event.key !== null) return;
    state = { ...empty(), ...readAll(store)[id], totals };
    publish();
  }

  // Record totals even before the first answer so the rail knows them.
  if (JSON.stringify(saved?.totals) !== JSON.stringify(totals)) update(() => {});

  return {
    resume,
    hasScene: (id) => state.scenes.includes(String(id)),
    markScene(sceneId) {
      const key = String(sceneId);
      if (state.scenes.includes(key)) return;
      update((current) => {
        if (!current.scenes.includes(key)) current.scenes.push(key);
      });
    },
    markPrediction(predId, correct, group = "predictions") {
      const key = String(predId);
      if (key in state[group]) return;
      update((current) => {
        current[group][key] ??= Boolean(correct);
      });
    },
    markCompared() {
      if (!state.compared)
        update((current) => {
          current.compared = true;
        });
    },
    markRecall(recallId, correct) {
      const key = String(recallId);
      if (state.recall[key]) return;
      update((current) => {
        current.recall[key] ||= Boolean(correct);
      });
    },
    summary: () => snapshot,
    onChange(fn) {
      if (!listeners.size) globalThis.addEventListener?.("storage", onStorage);
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
        if (!listeners.size) globalThis.removeEventListener?.("storage", onStorage);
      };
    },
    reset() {
      update((current) => Object.assign(current, empty()));
    },
  };
}

function readAll(store: ProgressStore): Record<string, ProgressState> {
  try {
    return JSON.parse(store.getItem(STORE_KEY) ?? "null") || {};
  } catch {
    return {};
  }
}

function summarize(state: ProgressState): ProgressSummary {
  const totals = state.totals ?? { scenes: 0, recall: 0, compare: true };
  const right = Object.values(state.recall ?? {}).filter(Boolean).length;
  const recallRight = Math.min(right, totals.recall || right);
  const predictions = Object.values(state.predictions ?? {});
  const followUps = Object.values(state.followUps ?? {});
  const scenesSeen = totals.sceneIds
    ? totals.sceneIds.filter((id) => state.scenes.includes(id)).length
    : Math.min(state.scenes?.length ?? 0, totals.scenes || (state.scenes?.length ?? 0));
  const compared = Boolean(state.compared);
  const total = totals.scenes + (totals.compare ? 1 : 0) + totals.recall;
  const got =
    scenesSeen + (totals.compare && compared ? 1 : 0) + Math.min(recallRight, totals.recall);
  return {
    scenesSeen,
    scenesTotal: totals.scenes,
    predictionsAnswered: predictions.length,
    predictionsRight: predictions.filter(Boolean).length,
    followUps: followUps.length
      ? { right: followUps.filter(Boolean).length, answered: followUps.length }
      : undefined,
    compare: totals.compare,
    compared,
    recallRight,
    recallTotal: totals.recall,
    recallResults: { ...state.recall },
    ratio: total ? got / total : 0,
    done: total > 0 && got >= total,
  };
}

/** Progress id for a lesson: the first lesson keeps the bare explorer id. */
export function lessonId(
  explorer: string,
  lesson: string | null | undefined,
  first: string,
): string {
  return !lesson || lesson === first ? explorer : `${explorer}:${lesson}`;
}

export type LessonStatus = "new" | "progress" | "done";

/** Status of any lesson without opening it: { status: "new" | "progress" | "done", ratio }. */
export function lessonStatus(
  id: string,
  { store = defaultStore() }: { store?: ProgressStore } = {},
): { status: LessonStatus; ratio: number; resume?: Record<string, string> } {
  const state = readAll(store)[id];
  if (!state) return { status: "new", ratio: 0 };
  const status = summaryStatus(summarize(state));
  let resume = state.totals?.resume;
  // Earlier saves recorded the alternate run only as a prefix on the scene ids.
  if (!resume && !id.includes("?")) {
    const method = state.totals?.sceneIds?.[0]?.match(/^([^:]+):/)?.[1];
    const explorer = id.split(":")[0];
    if (method && explorer === "cpu") resume = { algo: method };
    if (method && explorer === "transaction") resume = { mode: method };
  }
  return resume ? { ...status, resume } : status;
}

export function summaryStatus(s: ProgressSummary): { status: LessonStatus; ratio: number } {
  const touched = s.scenesSeen || s.predictionsAnswered || s.compared || s.recallRight;
  return { status: s.done ? "done" : touched ? "progress" : "new", ratio: s.ratio };
}

/** The progress line's parts: ["학습 진도", "핵심 장면 4/6", "예측 3/4", "비교 완료", "확인 문제 1/2"] and dots. */
export function progressParts(s: ProgressSummary): { parts: string[]; total: number; got: number } {
  const parts: string[] = [LABELS.progress, `${LABELS.scene} ${s.scenesSeen}/${s.scenesTotal}`];
  if (s.predictionsAnswered)
    parts.push(
      `${s.followUps ? "배정 예측" : "예측"} ${s.predictionsRight}/${s.predictionsAnswered}`,
    );
  if (s.followUps) parts.push(`숫자 예측 ${s.followUps.right}/${s.followUps.answered}`);
  if (s.compare !== false) parts.push(`비교 ${s.compared ? "완료" : "전"}`);
  if (s.recallTotal) parts.push(`${LABELS.recall} ${s.recallRight}/${s.recallTotal}`);
  const total = s.scenesTotal + (s.compare !== false ? 1 : 0) + s.recallTotal;
  const got =
    s.scenesSeen +
    (s.compare !== false && s.compared ? 1 : 0) +
    Math.min(s.recallRight, s.recallTotal);
  return { parts, total, got };
}

/** Vary the first option by question, preserving the source indices for
 * grading and the same order on retries, re-renders and shared links. */
export function choiceEntries<T>(choices: readonly T[], key?: string) {
  const entries = [...choices.entries()];
  if (!key) return entries;
  const offset = [...key].reduce((sum, c) => sum + c.charCodeAt(0), 0) % entries.length;
  return entries.slice(offset).concat(entries.slice(0, offset));
}

/** A 확인 문제: asked without the scene; every choice says why. */
export interface RecallChoice {
  label: string;
  correct?: boolean;
  why: string;
}
export interface RecallQuestion {
  id: string;
  question: string;
  /** Short form for "정답은 X입니다." when the right label is long. */
  answer?: string;
  choices: RecallChoice[];
}

/** The verdict line for a recall answer: "맞았습니다. …" / "정답은 X입니다. …". */
export function recallVerdict(q: RecallQuestion, choice: RecallChoice): string {
  const right = q.choices.find((c) => c.correct);
  return `${choice.correct ? LABELS.correct : LABELS.wrong(q.answer ?? right?.label ?? "")} ${choice.why}`;
}

/**
 * A misconception the lesson sets right: what learners commonly believe, what
 * is actually true, and where this experiment shows it. `scene` is the
 * 1-based 핵심 장면 at which the 해설 shows it; every one is listed again in 정리.
 */
export interface Misconception {
  id: string;
  wrong: string;
  right: string;
  check: string;
  scene?: number;
}
