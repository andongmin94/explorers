// Lessons of an explorer: which one this page shows (?lesson=…), their URLs
// and progress ids. The rail itself is src/components/shell/lesson-rail.tsx.
//
//   const lesson = currentLesson(LESSONS);                     // from ?lesson=…
//   const progress = useProgress(progressIdFor("cpu", LESSONS, lesson.id), { scenes, recall });
//
// Lessons switch by navigation (each lesson is its own URL), so a page only
// ever runs one lesson. A lesson may give its own `href` (e.g. another page).
import { useSyncExternalStore } from "react";
import { lessonId, lessonStatus } from "./lesson-kit.ts";
import { PHONE } from "./use-media-query.ts";

/** The part of a lesson the rail needs. */
export interface RailLesson {
  id: string;
  name: string;
  sub?: string;
  href?: string;
  /** Canonical input for an experiment whose questions depend on the settings. */
  progressKey?: string;
}

/** Only the input is part of the progress id. The method and position belong to the link. */
export interface Experiment {
  progressKey: string;
  algo: string;
  step: number;
}

export function experimentHref({ progressKey, algo, step }: Experiment) {
  return `./?${progressKey}&algo=${encodeURIComponent(algo)}&step=${step}`;
}

export function rememberExperiment(explorer: string, experiment: Experiment) {
  try {
    localStorage.setItem(`explorers:recent:${explorer}`, JSON.stringify(experiment));
  } catch {
    // The experiment also works when browser storage is unavailable.
  }
}

function subscribeStorage(notify: () => void) {
  window.addEventListener("storage", notify);
  return () => window.removeEventListener("storage", notify);
}

/** Moving between milestones updates the resume link without changing progress. */
export function useRecentExperiment(explorer: string) {
  return useSyncExternalStore(subscribeStorage, () => {
    try {
      return localStorage.getItem(`explorers:recent:${explorer}`);
    } catch {
      return null;
    }
  });
}

export function recentExperiment(saved: string | null, lesson: RailLesson): RailLesson {
  if (!saved || lesson.id !== "custom" || !lesson.progressKey) return lesson;
  try {
    const experiment: Experiment = JSON.parse(saved);
    if (!experiment.progressKey.startsWith("lesson=custom&")) return lesson;
    return {
      ...lesson,
      name: `${lesson.name} 이어하기`,
      progressKey: experiment.progressKey,
      href: experimentHref(experiment),
    };
  } catch {
    return lesson;
  }
}

/** The lesson named by ?lesson=…, or the first one. */
export function currentLesson<L extends RailLesson>(
  lessons: L[],
  search: string = globalThis.location?.search ?? "",
): L {
  const id = new URLSearchParams(search).get("lesson");
  return lessons.find((l) => l.id === id) ?? lessons[0];
}

/** URL of a lesson: its own href, the bare page for the first, else ?lesson=id. */
export function lessonHref(
  lessons: RailLesson[],
  lesson: RailLesson,
  resume?: Record<string, string>,
): string {
  const href =
    lesson.href ??
    (lesson.id === lessons[0].id ? "./" : `./?lesson=${encodeURIComponent(lesson.id)}`);
  if (!resume) return href;
  return href + (href.includes("?") ? "&" : "?") + new URLSearchParams(resume);
}

/** Keep a scene link current without adding history entries for individual steps. */
export function replaceLessonQuery(values: Record<string, string | number | null>) {
  const url = new URL(location.href);
  for (const [key, value] of Object.entries(values)) {
    if (value === null) url.searchParams.delete(key);
    else url.searchParams.set(key, String(value));
  }
  // Keep the disk experiment's comma-separated queue readable.
  url.search = url.searchParams.toString().replaceAll("%2C", ",");
  if (url.href !== location.href) history.replaceState(history.state, "", url);
}

/** Next lesson in this explorer, or null after the last one (for the 정리 link). */
export function nextLesson(
  lessons: RailLesson[],
  currentId: string,
  saved?: string | null,
  explorer?: string,
): { href: string; title: string } | null {
  const i = lessons.findIndex((l) => l.id === currentId);
  const entry = i >= 0 ? lessons[i + 1] : null;
  const next = entry && saved ? recentExperiment(saved, entry) : entry;
  if (!next) return null;
  const resume =
    explorer && !next.progressKey && !matchMedia(PHONE).matches
      ? lessonStatus(progressIdFor(explorer, lessons, next)).resume
      : undefined;
  return { href: lessonHref(lessons, next, resume), title: next.name };
}

/** Progress id for a lesson of this explorer (see lessonId in lesson-kit.ts). */
export function progressIdFor(
  explorer: string,
  lessons: RailLesson[],
  lesson: string | RailLesson,
): string {
  const { id, progressKey } =
    typeof lesson === "string" ? (lessons.find((l) => l.id === lesson) ?? { id: lesson }) : lesson;
  const base = lessonId(explorer, id, lessons[0].id);
  return progressKey ? base + "?" + progressKey : base;
}
