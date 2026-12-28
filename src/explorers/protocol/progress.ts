// Learning progress per lesson, kept in localStorage: the 핵심 장면 reached, the
// first verdict of each prediction and each 확인 문제. The picker, the top bar
// and the 정리 panel all count the same: 핵심 장면 + 확인 문제. The same marks are
// mirrored into the shared explorer progress (shared/lesson-kit.js).
import type { Lesson, PlaybackState } from "./types.ts";
import { createProgress, type LessonStatus } from "@/lib/lesson-kit.ts";
const PROGRESS_STORAGE_KEY = "protocol-explorer:progress:v1";

interface LessonProgress {
  started?: boolean;
  scenes?: number[];
  predictions?: Record<string, boolean>;
  recall?: Record<string, boolean>;
}

function loadLessonProgress(): Record<string, LessonProgress> {
  try {
    const savedProgress = JSON.parse(localStorage.getItem(PROGRESS_STORAGE_KEY) as string);
    return savedProgress && typeof savedProgress === "object" ? savedProgress : {};
  } catch {
    return {};
  }
}
let lessonProgress = loadLessonProgress();
let inMemory = false;
// The React page re-renders the rail and the toolbar when progress changes.
const listeners = new Set<() => void>();
let version = 0;
/** Subscribe to progress changes (for useSyncExternalStore); returns the unsubscribe. */
function subscribeProgress(listener: () => void) {
  if (!listeners.size) globalThis.addEventListener?.("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) globalThis.removeEventListener?.("storage", onStorage);
  };
}
/** A number that changes whenever progress changes. */
const progressVersion = () => version;
function publish() {
  version++;
  listeners.forEach((listener) => listener());
}
function onStorage(event: StorageEvent) {
  if (inMemory || (event.key !== PROGRESS_STORAGE_KEY && event.key !== null)) return;
  lessonProgress = loadLessonProgress();
  publish();
}
function saveLessonProgress() {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(lessonProgress));
  } catch {
    inMemory = true;
  }
  publish();
}
/** The lesson has been started: it shows as under way from now on. */
function recordLessonProgress(lesson: Pick<Lesson, "id">, playback: PlaybackState) {
  if (!playback.started || lessonProgress[lesson.id]?.started) return;
  entry(lesson).started = true;
  saveLessonProgress();
}
/** What progress needs of a lesson: its catalog entry. */
type LessonRef = { id: string; scenes: number; recall: number };
function getLessonCompletion({ id, scenes, recall }: LessonRef) {
  const progress = lessonProgress[id];
  if (!progress) return 0;
  const right = Object.values(progress.recall ?? {}).filter(Boolean).length;
  const got = Math.min(progress.scenes?.length ?? 0, scenes) + Math.min(right, recall);
  return got / (scenes + recall);
}
function getLessonStatus(lesson: LessonRef): LessonStatus {
  const progress = lessonProgress[lesson.id];
  if (getLessonCompletion(lesson) === 1) return "done";
  return progress?.started || progress?.scenes?.length ? "progress" : "new";
}
const sharedProgress = createProgress("protocol");
// Read before each edit so a background tab keeps other lessons and earlier answers.
function entry(lesson: Pick<Lesson, "id">) {
  if (!inMemory) lessonProgress = loadLessonProgress();
  return (lessonProgress[lesson.id] ??= {});
}

/** A 핵심 장면 (a step with a prediction) was reached. */
function markKeyScene(lesson: Lesson, step: number) {
  const progress = entry(lesson);
  progress.scenes ??= [];
  sharedProgress.markScene(`${lesson.id}:${step}`);
  if (progress.scenes.includes(step)) return;
  progress.scenes.push(step);
  saveLessonProgress();
}
/** The first answer to the prediction for this packet. */
function markPrediction(lesson: Lesson, packet: number, correct: boolean) {
  const progress = entry(lesson);
  progress.predictions ??= {};
  sharedProgress.markPrediction(`${lesson.id}:${packet}`, correct);
  if (packet in progress.predictions) return;
  progress.predictions[packet] = Boolean(correct);
  saveLessonProgress();
}
/** A 확인 문제 answer; once right it stays right. */
function markRecall(lesson: Lesson, id: string, correct: boolean) {
  const progress = entry(lesson);
  progress.recall ??= {};
  if (progress.recall[id]) return;
  progress.recall[id] = Boolean(correct);
  saveLessonProgress();
}
/** Counts for the progress line of one lesson's 정리. */
export interface LearningSummary {
  scenesSeen: number;
  scenesTotal: number;
  predictionsAnswered: number;
  predictionsRight: number;
  recallRight: number;
  recallTotal: number;
  recallResults: Readonly<Record<string, boolean>>;
}
function getLearningSummary(
  lesson: Lesson,
  { scenes = 0, recall = [] }: { scenes?: number; recall?: { id: string }[] } = {},
): LearningSummary {
  const progress: Partial<LessonProgress> = lessonProgress[lesson.id] ?? {};
  const predictions = Object.values(progress.predictions ?? {});
  return {
    scenesSeen: Math.min((progress.scenes ?? []).length, scenes),
    scenesTotal: scenes,
    predictionsAnswered: predictions.length,
    predictionsRight: predictions.filter(Boolean).length,
    recallRight: recall.filter((q) => progress.recall?.[q.id]).length,
    recallTotal: recall.length,
    recallResults: { ...progress.recall },
  };
}

export {
  getLearningSummary,
  getLessonCompletion,
  getLessonStatus,
  markKeyScene,
  markPrediction,
  markRecall,
  progressVersion,
  recordLessonProgress,
  sharedProgress,
  subscribeProgress,
};
